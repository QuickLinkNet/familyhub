package io.github.quicklinknet.familyhub.update

import org.json.JSONException
import org.json.JSONObject

/** Was unter `/app/android.json` auf dem Server steht. */
data class Release(val code: Int, val file: String, val sha256: String) {

    fun isNewerThan(installed: Int) = code > installed

    companion object {
        private val plainName = Regex("[A-Za-z0-9._-]+\\.apk")
        private val hash = Regex("[0-9a-f]{64}")

        /** `null` bei allem, was nicht genau passt. Ohne die Datei antwortet der Server mit der Startseite. */
        fun parse(text: String): Release? {
            val data = try { JSONObject(text) } catch (_: JSONException) { return null }
            val release = Release(data.optInt("code"), data.optString("file"), data.optString("sha256").lowercase())
            return release.takeIf { it.code > 0 && plainName.matches(it.file) && hash.matches(it.sha256) }
        }
    }
}
