package io.github.quicklinknet.familyhub.calls

import org.json.JSONObject

/** Jemand aus der Familie ruft an. */
data class FamilyCall(val id: String, val name: String) {
    companion object {
        fun from(data: JSONObject?): FamilyCall? {
            val id = data?.optString("id").orEmpty()
            val name = data?.optJSONObject("person")?.optString("name").orEmpty()
            return if (id.isEmpty() || name.isEmpty()) null else FamilyCall(id, name)
        }
    }
}
