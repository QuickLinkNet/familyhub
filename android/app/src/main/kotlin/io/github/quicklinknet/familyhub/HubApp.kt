package io.github.quicklinknet.familyhub

import android.app.Application
import io.github.quicklinknet.familyhub.calls.CallNotices
import io.github.quicklinknet.familyhub.update.UpdateNotice

class HubApp : Application() {

    /** Sieht gerade jemand auf FamilyHub? Dann klingelt die Seite selbst. */
    @Volatile
    var isOnScreen = false

    /** Klingelt es gerade, während FamilyHub zu ist? */
    @Volatile
    var isRinging = false

    override fun onCreate() {
        super.onCreate()
        CallNotices(this).createChannels()
        UpdateNotice(this).createChannel()
    }
}
