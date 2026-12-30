package io.github.quicklinknet.familyhub.calls

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import java.io.IOException
import kotlin.concurrent.thread

/** „Ablehnen“ in der Meldung, ohne FamilyHub zu öffnen. */
class DeclineReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val callId = intent.getStringExtra(CALL_ID) ?: return
        CallNotices(context).stopRinging()
        val work = goAsync()
        thread {
            try { CallServer.decline(callId) } catch (_: IOException) { /* Dann klingelt es drüben eben noch zu Ende. */ }
            work.finish()
        }
    }

    companion object {
        private const val CALL_ID = "call"

        fun intent(context: Context, callId: String): PendingIntent = PendingIntent.getBroadcast(
            context, 0, Intent(context, DeclineReceiver::class.java).putExtra(CALL_ID, callId),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
    }
}
