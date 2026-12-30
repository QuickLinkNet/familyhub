package io.github.quicklinknet.familyhub.calls

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Nach einem Neustart oder einer neuen Version soll es wieder klingeln, ohne dass jemand die App öffnet. */
class WakeReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) CallWatchService.start(context)
    }
}
