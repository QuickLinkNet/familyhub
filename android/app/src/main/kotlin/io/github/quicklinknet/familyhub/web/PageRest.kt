package io.github.quicklinknet.familyhub.web

import android.media.AudioManager
import android.webkit.WebView
import io.github.quicklinknet.familyhub.calls.CallWatchService

/**
 * Im Hintergrund steht die Uhr der Seite. Sonst fragt und klingelt sie neben der Hülle her, auch in der Ruhezeit.
 * Gespräche und Musik dürfen vorher zu Ende laufen, samt dem nächsten Lied.
 */
class PageRest(private val web: WebView) {

    private val audio = web.context.getSystemService(AudioManager::class.java)
    private var quietLooks = 0
    private val nextLook = Runnable { look() }

    fun begin() {
        quietLooks = 0
        web.post(nextLook)
    }

    fun end() {
        web.removeCallbacks(nextLook)
        web.resumeTimers()
    }

    private fun look() {
        val isBusy = CallWatchService.isTalking(web.context) || audio.isMusicActive
        quietLooks = if (isBusy) 0 else quietLooks + 1
        // Zwischen zwei Liedern ist es kurz still.
        if (quietLooks > 1) web.pauseTimers() else web.postDelayed(nextLook, LOOK_MS)
    }

    private companion object { const val LOOK_MS = 3_000L }
}
