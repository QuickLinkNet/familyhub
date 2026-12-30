package io.github.quicklinknet.familyhub.web

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class HubNoticeTest {

    @Test
    fun `liest die Version des Browserfensters`() {
        assertEquals(133, chromium("Mozilla/5.0 (Linux; Android 16; Demo; wv) AppleWebKit/537.36 Version/4.0 Chrome/133.0.6943.137 Mobile Safari/537.36"))
        assertNull(chromium("Mozilla/5.0 (Linux; Android 11)"))
    }
}
