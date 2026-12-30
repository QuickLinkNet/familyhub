package io.github.quicklinknet.familyhub.update

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import io.github.quicklinknet.familyhub.R

class UpdateNotice(private val context: Context) {

    private val manager = context.getSystemService(NotificationManager::class.java)

    fun createChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        manager.createNotificationChannel(NotificationChannel(CHANNEL, context.getString(R.string.update_channel), NotificationManager.IMPORTANCE_DEFAULT))
    }

    /** @param confirm Androids eigene Frage „App aktualisieren?“ */
    @Suppress("DEPRECATION")
    fun ask(confirm: Intent) {
        val open = PendingIntent.getActivity(context, 0, confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, CHANNEL) else Notification.Builder(context)
        val notice = builder
            .setSmallIcon(R.drawable.ic_house)
            .setColor(context.getColor(R.color.brand))
            .setContentTitle(context.getString(R.string.update_title))
            .setContentText(context.getString(R.string.update_text))
            .setContentIntent(open)
            .setAutoCancel(true)
        manager.notify(NOTICE, notice.build())
    }

    private companion object {
        const val CHANNEL = "update"
        const val NOTICE = 10
    }
}
