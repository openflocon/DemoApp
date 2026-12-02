package io.openflocon.demoshop.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Brand = Color(0xFF4338CA)

private val Scheme = lightColorScheme(
    primary = Brand,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE5E3FF),
    onPrimaryContainer = Color(0xFF1B1464),
    secondary = Color(0xFF5B5B7A),
    background = Color(0xFFFBFAFF),
    surface = Color(0xFFFBFAFF),
    surfaceVariant = Color(0xFFF0EFF8),
)

@Composable
fun ShopTheme(content: @Composable () -> Unit) = MaterialTheme(colorScheme = Scheme, content = content)
