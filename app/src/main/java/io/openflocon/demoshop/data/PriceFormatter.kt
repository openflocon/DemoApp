package io.openflocon.demoshop.data

import java.util.Locale

/** French formatting: "19,90 €". A missing price renders as "0,00 €". */
fun formatPrice(price: Double?, currency: String): String {
    val symbol = when (currency) {
        "EUR" -> "€"
        "USD" -> "$"
        "GBP" -> "£"
        else -> currency
    }
    return String.format(Locale.FRANCE, "%.2f", price ?: 0.0) + " " + symbol
}
