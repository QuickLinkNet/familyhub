package io.github.quicklinknet.familyhub.calls

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test

class RingStateTest {

    private val call = FamilyCall("a", "Jonas")
    private val state = RingState()

    @Test
    fun `klingelt je Anruf nur einmal los`() {
        assertEquals(RingState.Step.Stay, state.next(null))
        assertEquals(RingState.Step.Ring(call), state.next(call))
        assertEquals(RingState.Step.Stay, state.next(call))
    }

    @Test
    fun `hoert auf, wenn der Anruf weg ist`() {
        state.next(call)
        assertEquals(RingState.Step.Over(call), state.next(null))
        assertFalse(state.isRinging)
    }

    @Test
    fun `der naechste Anruf klingelt neu`() {
        state.next(call)
        val second = FamilyCall("b", "Miriam")
        assertEquals(RingState.Step.Ring(second), state.next(second))
    }

    @Test
    fun `die offene App uebernimmt ohne Meldung ueber einen verpassten Anruf`() {
        state.next(call)
        state.handOver(isLocked = false)
        assertEquals(RingState.Step.Stay, state.next(null))
    }

    @Test
    fun `wer den Bildschirm ausmacht, hat fuer diesen Anruf Ruhe`() {
        state.next(call)
        state.handOver(isLocked = false)
        assertEquals(RingState.Step.Stay, state.next(call))
        val second = FamilyCall("b", "Miriam")
        assertEquals(RingState.Step.Ring(second), state.next(second))
    }

    @Test
    fun `liegt das Geraet gesperrt herum, wird der verpasste Anruf gemeldet`() {
        state.next(call)
        state.handOver(isLocked = true)
        assertEquals(RingState.Step.Over(call), state.next(null))
        assertEquals(RingState.Step.Stay, state.next(null))
    }

    @Test
    fun `wer den Bildschirm beim Klingeln ausmacht, findet spaeter eine Meldung`() {
        state.next(call)
        state.handOver(isLocked = false)
        state.next(call)
        assertEquals(RingState.Step.Over(call), state.next(null))
    }
}
