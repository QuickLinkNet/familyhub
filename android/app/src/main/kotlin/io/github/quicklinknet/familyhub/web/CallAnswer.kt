package io.github.quicklinknet.familyhub.web

import android.webkit.WebView

private const val AGAIN_MS = 400L
private const val TRIES = 30

/**
 * „Annehmen“ in der Meldung geht gleich ran. Die Seite braucht einen Moment, bis sie den Anruf kennt,
 * siehe src/features/calls/utils/appShell.ts. Kennt sie das noch nicht, tippt man dort noch einmal auf „Annehmen“.
 */
fun WebView.answerCall(tries: Int = TRIES) {
    evaluateJavascript("window.familyhubAnswer?.() === true") { done ->
        if (done != "true" && tries > 1) postDelayed({ answerCall(tries - 1) }, AGAIN_MS)
    }
}
