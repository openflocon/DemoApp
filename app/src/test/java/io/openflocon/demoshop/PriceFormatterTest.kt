package io.openflocon.demoshop

import io.openflocon.demoshop.data.formatPrice
import org.junit.Assert.assertEquals
import org.junit.Test

class PriceFormatterTest {
    @Test
    fun formatsEuroWithFrenchDecimalComma() {
        assertEquals("19,90 €", formatPrice(19.9, "EUR"))
    }

    @Test
    fun nullPriceRendersAsZero_visibleBugOfProduct27() {
        assertEquals("0,00 €", formatPrice(null, "EUR"))
    }
}
