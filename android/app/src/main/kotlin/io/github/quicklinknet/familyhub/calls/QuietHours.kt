package io.github.quicklinknet.familyhub.calls

import org.json.JSONObject

/** Ruhezeit aus dem Profil. Dieselbe Regel wie in src/features/preferences/utils/quietHours.ts. */
data class QuietHours(private val start: String, private val end: String) {

    /** @param time Uhrzeit als `HH:mm` */
    fun covers(time: String): Boolean =
        if (start < end) time >= start && time < end else time >= start || time < end

    companion object {
        /** `null`, wenn die Person keine Ruhezeit möchte. */
        fun from(data: JSONObject?): QuietHours? {
            if (data == null || !data.optBoolean("quietHoursEnabled")) return null
            val start = data.optString("quietHoursStart")
            val end = data.optString("quietHoursEnd")
            return if (start.isEmpty() || end.isEmpty()) null else QuietHours(start, end)
        }
    }
}
