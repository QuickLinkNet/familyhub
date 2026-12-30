package io.github.quicklinknet.familyhub.calls

import android.app.Activity
import android.os.Build
import android.view.WindowManager
import java.io.IOException
import kotlin.concurrent.thread

/** Ein Anruf darf über den Sperrbildschirm. Sobald er vorbei ist, ist wieder zu: Weiterblättern geht nur entsperrt. */
class LockScreenPass(private val activity: Activity) {

    @Volatile
    private var guard: Thread? = null

    fun open() {
        if (guard != null) return
        show(true)
        guard = thread(name = "lock") { closeWhenOver() }
    }

    fun close() {
        val running = guard ?: return
        guard = null
        running.interrupt()
        show(false)
    }

    private fun closeWhenOver() {
        var misses = 0
        while (guard === Thread.currentThread() && misses < 2) {
            try { Thread.sleep(LOOK_MS) } catch (_: InterruptedException) { return }
            misses = if (isCalling()) 0 else misses + 1
        }
        activity.runOnUiThread(::close)
    }

    private fun isCalling(): Boolean =
        CallWatchService.isTalking(activity) || try { CallServer.incoming() != null } catch (_: IOException) { false }

    private fun show(isOver: Boolean) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            activity.setShowWhenLocked(isOver)
            activity.setTurnScreenOn(isOver)
            return
        }
        @Suppress("DEPRECATION")
        val flags = WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
        if (isOver) activity.window.addFlags(flags) else activity.window.clearFlags(flags)
    }

    private companion object { const val LOOK_MS = 2_000L }
}
