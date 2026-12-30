package io.github.quicklinknet.familyhub.web

import android.webkit.WebView
import io.github.quicklinknet.familyhub.BuildConfig
import io.github.quicklinknet.familyhub.R

/** Kurze Meldungen der Hülle, wenn FamilyHub selbst nicht zu sehen ist. Der Knopf öffnet FamilyHub. */
enum class HubNotice(val title: Int, val text: Int, val button: Int) {
    OFFLINE(R.string.offline_title, R.string.offline_text, R.string.offline_button),
    OUTDATED(R.string.outdated_title, R.string.outdated_text, R.string.outdated_button),
}

fun WebView.show(notice: HubNotice) {
    val words = mapOf("title" to notice.title, "text" to notice.text, "button" to notice.button)
    val page = context.assets.open("notice.html").bufferedReader().use { it.readText() }
    val filled = words.entries.fold(page) { html, (name, text) -> html.replace("{{$name}}", context.getString(text)) }
    loadDataWithBaseURL(BuildConfig.SERVER, filled, "text/html", "utf-8", BuildConfig.SERVER)
}

/** FamilyHub mischt seine Farben im Browser, das geht ab Chromium 111. Ältere zeigen gar nichts oder ein Durcheinander. */
fun WebView.isOutdated(): Boolean = (chromium(settings.userAgentString) ?: OLDEST) < OLDEST

internal fun chromium(agent: String): Int? = Regex("Chrome/(\\d+)").find(agent)?.groupValues?.get(1)?.toIntOrNull()

private const val OLDEST = 111
