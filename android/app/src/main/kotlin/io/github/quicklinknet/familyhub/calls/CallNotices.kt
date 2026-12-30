package io.github.quicklinknet.familyhub.calls

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Person
import android.content.ContentResolver
import android.content.Context
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import io.github.quicklinknet.familyhub.MainActivity
import io.github.quicklinknet.familyhub.R

/** Klingeln, verpasste Anrufe und der kleine Hinweis, dass FamilyHub wach ist. */
class CallNotices(private val context: Context) {

    private val manager = context.getSystemService(NotificationManager::class.java)
    /** Mit Namen statt Nummer: Der Kanal merkt sich die Adresse, und Nummern ändern sich mit jeder Version. */
    private val melody = Uri.parse("${ContentResolver.SCHEME_ANDROID_RESOURCE}://${context.packageName}/raw/${context.resources.getResourceEntryName(R.raw.ring)}")
    private val asRingtone = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

    fun createChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        manager.createNotificationChannel(
            NotificationChannel(WATCH, context.getString(R.string.watch_channel), NotificationManager.IMPORTANCE_MIN).apply {
                description = context.getString(R.string.watch_channel_hint)
                setShowBadge(false)
            },
        )
        manager.createNotificationChannel(
            NotificationChannel(CALLS, context.getString(R.string.call_channel), NotificationManager.IMPORTANCE_HIGH).apply {
                description = context.getString(R.string.call_channel_hint)
                setSound(melody, asRingtone)
                vibrationPattern = buzz
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            },
        )
        manager.createNotificationChannel(
            NotificationChannel(MISSED, context.getString(R.string.missed_channel), NotificationManager.IMPORTANCE_DEFAULT),
        )
    }

    fun ring(call: FamilyCall) {
        val open = opener(MainActivity.Reason.RINGING)
        val answer = opener(MainActivity.Reason.ANSWER)
        val decline = DeclineReceiver.intent(context, call.id)
        val notice = builder(CALLS)
            .setContentTitle(context.getString(R.string.call_title, call.name))
            .setContentText(context.getString(R.string.call_text))
            .setCategory(Notification.CATEGORY_CALL)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setContentIntent(open)
            // Bei dunklem Bildschirm geht FamilyHub von selbst auf, sonst kommt die Meldung von oben.
            .setFullScreenIntent(open, true)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            // Als echter Anruf bleibt die Meldung oben stehen und wird nie mit anderen zusammengefasst und dabei stumm.
            notice.setContentText(context.getString(R.string.call_short)).setStyle(Notification.CallStyle.forIncomingCall(Person.Builder().setName(call.name).setImportant(true).build(), decline, answer))
        } else {
            notice.addAction(action(R.string.call_decline, decline)).addAction(action(R.string.call_answer, answer))
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) notice.setTimeoutAfter(RING_MS) else soundWithoutChannel(notice)
        // Wiederholt den Klingelton, bis jemand reagiert.
        manager.notify(RINGING, notice.build().apply { flags = flags or Notification.FLAG_INSISTENT })
    }

    fun stopRinging() = manager.cancel(RINGING)

    fun missed(call: FamilyCall) {
        val notice = builder(MISSED)
            .setContentTitle(context.getString(R.string.missed_title))
            .setContentText(context.getString(R.string.missed_text, call.name))
            .setContentIntent(opener(MainActivity.Reason.CALLS))
            .setAutoCancel(true)
        manager.notify(MISSED_CALL, notice.build())
    }

    /** Ohne diesen Hinweis dürfte FamilyHub im Hintergrund nicht wach bleiben. */
    fun awake(isTalking: Boolean): Notification = builder(WATCH)
        .setContentTitle(context.getString(R.string.app_name))
        .setContentText(context.getString(if (isTalking) R.string.talk_text else R.string.watch_text))
        .setContentIntent(opener(MainActivity.Reason.HOME))
        .setOngoing(true)
        .build()

    private fun opener(reason: MainActivity.Reason): PendingIntent =
        PendingIntent.getActivity(context, reason.ordinal, MainActivity.intent(context, reason), FLAGS)

    private fun action(text: Int, intent: PendingIntent) =
        Notification.Action.Builder(null, context.getString(text), intent).build()

    @Suppress("DEPRECATION")
    private fun builder(channel: String): Notification.Builder {
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, channel) else Notification.Builder(context)
        return builder.setSmallIcon(R.drawable.ic_house).setColor(context.getColor(R.color.brand))
    }

    /** Bis Android 7 hängen Ton und Vorrang an der Meldung selbst. */
    @Suppress("DEPRECATION")
    private fun soundWithoutChannel(notice: Notification.Builder) {
        notice.setPriority(Notification.PRIORITY_MAX).setSound(melody, asRingtone).setVibrate(buzz)
    }

    companion object {
        const val AWAKE = 1
        private const val RINGING = 2
        private const val MISSED_CALL = 3
        private const val WATCH = "watch"
        private const val CALLS = "calls"
        private const val MISSED = "missed"
        /** Länger klingelt es auch drüben nicht. */
        private const val RING_MS = 60_000L
        private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        private val buzz = longArrayOf(0, 400, 200, 400, 1600)
    }
}
