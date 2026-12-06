package io.openflocon.demoshop.data

import java.util.Locale

/** en-US formatting with the symbol first: "€19.90". A missing price renders as "€0.00". */
fun formatPrice(price: Double?, currency: String): String {
    val symbol = when (currency) {
        "EUR" -> "€"
        "USD" -> "$"
        "GBP" -> "£"
        else -> currency
    }
    return symbol + String.format(Locale.US, "%.2f", price ?: 0.0)
}
