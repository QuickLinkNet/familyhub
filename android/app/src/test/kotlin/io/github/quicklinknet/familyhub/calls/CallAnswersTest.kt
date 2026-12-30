package io.github.quicklinknet.familyhub.calls

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CallAnswersTest {

    @Test
    fun `liest einen Anruf`() {
        val data = JSONObject("""{"id":"a","status":"ringing","person":{"id":"p","name":"Jonas"}}""")
        assertEquals(FamilyCall("a", "Jonas"), FamilyCall.from(data))
        assertNull(FamilyCall.from(null))
        assertNull(FamilyCall.from(JSONObject("""{"id":"a"}""")))
    }

    @Test
    fun `Ruhezeit geht auch ueber Mitternacht`() {
        val night = QuietHours("21:00", "07:00")
        assertTrue(night.covers("21:00"))
        assertTrue(night.covers("03:30"))
        assertFalse(night.covers("07:00"))
        assertFalse(night.covers("12:00"))
        val noon = QuietHours("12:00", "14:00")
        assertTrue(noon.covers("13:59"))
        assertFalse(noon.covers("14:00"))
    }

    @Test
    fun `ohne Ruhezeit klingelt es immer`() {
        assertNull(QuietHours.from(JSONObject("""{"quietHoursEnabled":false,"quietHoursStart":"21:00","quietHoursEnd":"07:00"}""")))
        assertEquals(QuietHours("21:00", "07:00"), QuietHours.from(JSONObject("""{"quietHoursEnabled":true,"quietHoursStart":"21:00","quietHoursEnd":"07:00"}""")))
    }
}
