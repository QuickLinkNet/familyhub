package io.github.quicklinknet.familyhub.calls

import android.app.KeyguardManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioManager
import android.media.MediaRecorder
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import io.github.quicklinknet.familyhub.HubApp
import io.github.quicklinknet.familyhub.update.Updater
import java.io.IOException
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.concurrent.thread

/**
 * Wacht über Anrufe, solange FamilyHub nicht zu sehen ist, und hält ein laufendes Gespräch am Leben.
 * Fragt den Server selbst, ohne Google oder Amazon dazwischen: So klappt es auch auf Fire-Tablets.
 */
class CallWatchService : Service() {

    private val app by lazy { application as HubApp }
    private val ring = RingState()
    private val notices by lazy { CallNotices(this) }
    private val updater by lazy { Updater(this) }
    private val awake by lazy { getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "FamilyHub:calls") }
    private var quietHours: QuietHours? = null
    private var quietHoursReadAt = 0L
    private var isTalking = false
    private var watcher: Thread? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        isTalking = isTalking(this)
        try { show() } catch (_: IllegalStateException) { stopSelf(); return START_NOT_STICKY }
        val running = watcher
        if (running?.isAlive == true) running.interrupt() else watcher = thread(name = "calls") { watch() }
        return START_STICKY
    }

    override fun onDestroy() {
        watcher.also { watcher = null }?.interrupt()
        if (awake.isHeld) awake.release()
        notices.stopRinging()
    }

    private fun watch() {
        while (watcher === Thread.currentThread()) {
            val pause = try { look() }
                catch (_: CallServer.SignedOut) { stopSelf(); return }
                catch (_: IOException) { OFFLINE_MS }
            // Beim Öffnen und Schließen der App wird sofort nachgesehen.
            try { Thread.sleep(pause) } catch (_: InterruptedException) { /* weiter */ }
        }
    }

    /** @return Pause bis zum nächsten Blick, in Millisekunden */
    private fun look(): Long {
        if (isTalking && !isTalking(this)) { isTalking = false; show() }
        if (app.isOnScreen) {
            ring.handOver(isLocked = getSystemService(KeyguardManager::class.java).isKeyguardLocked)
            app.isRinging = false
            stayAwake(false)
            return ON_SCREEN_MS
        }
        if (!isTalking && !ring.isRinging) updater.runIfDue()
        stayAwake(isTalking || !isQuiet())
        if (isTalking) return TALKING_MS
        if (!awake.isHeld) return QUIET_MS
        when (val step = ring.next(CallServer.incoming())) {
            is RingState.Step.Ring -> {
                app.isRinging = true
                notices.ring(step.call)
            }
            is RingState.Step.Over -> {
                app.isRinging = false
                notices.stopRinging()
                if (CallServer.wasMissed(step.call)) notices.missed(step.call)
            }
            RingState.Step.Stay -> Unit
        }
        return if (ring.isRinging) RINGING_MS else WATCH_MS
    }

    private fun isQuiet(): Boolean {
        val now = System.currentTimeMillis()
        if (now - quietHoursReadAt > QUIET_HOURS_MS) {
            // Klappt das gerade nicht, gilt die letzte bekannte Ruhezeit. Klingeln muss es trotzdem.
            try { quietHours = CallServer.quietHours() } catch (error: IOException) { if (error is CallServer.SignedOut) throw error }
            quietHoursReadAt = now
        }
        return quietHours?.covers(SimpleDateFormat("HH:mm", Locale.ROOT).format(Date(now))) == true
    }

    /** Ohne das schläft das Gerät bei dunklem Bildschirm ein und hört keinen Anruf. */
    private fun stayAwake(isWanted: Boolean) {
        if (isWanted && !awake.isHeld) awake.acquire()
        if (!isWanted && awake.isHeld) awake.release()
    }

    private fun show() {
        val notice = notices.awake(isTalking)
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) { startForeground(CallNotices.AWAKE, notice); return }
        val watching = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE else 0
        val talking = if (isTalking && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE else 0
        startForeground(CallNotices.AWAKE, notice, watching or talking)
    }

    companion object {
        private const val WATCH_MS = 6_000L
        private const val RINGING_MS = 2_000L
        private const val ON_SCREEN_MS = 3_000L
        private const val TALKING_MS = 4_000L
        private const val QUIET_MS = 30_000L
        private const val OFFLINE_MS = 20_000L
        private const val QUIET_HOURS_MS = 10 * 60_000L

        /**
         * Startet die Wache oder lässt sie sofort nachsehen. Aufrufen, solange die App noch zu sehen ist:
         * Danach gibt Android das Mikrofon für ein laufendes Gespräch nicht mehr her.
         */
        fun start(context: Context) {
            val intent = Intent(context, CallWatchService::class.java)
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(intent) else context.startService(intent)
            } catch (_: IllegalStateException) { /* Android lässt es gerade nicht zu. Beim nächsten Öffnen klappt es. */ }
        }

        /** Nimmt FamilyHub gerade ein Gespräch auf? */
        fun isTalking(context: Context): Boolean =
            context.getSystemService(AudioManager::class.java).activeRecordingConfigurations
                .any { it.clientAudioSource in talkSources }

        /** Je nach Gerät und Version meldet das Browserfenster sein Mikrofon anders. Sprachassistenten lauschen unter eigenem Namen. */
        private val talkSources = setOf(MediaRecorder.AudioSource.VOICE_COMMUNICATION, MediaRecorder.AudioSource.CAMCORDER, MediaRecorder.AudioSource.MIC)
    }
}
