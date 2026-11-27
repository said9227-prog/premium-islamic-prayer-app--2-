package com.premium.prayertimes.presentation.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val EmeraldDark = Color(0xFF082C26)
val DeepGreen = Color(0xFF12483D)
val RoyalGold = Color(0xFFD6B56D)
val Ivory = Color(0xFFF7F2E8)
val SoftGreen = Color(0xFFB8C9BE)
val Cream = Color(0xFFF5F0E5)

private val DarkScheme = darkColorScheme(
    primary = RoyalGold, onPrimary = EmeraldDark,
    background = EmeraldDark, onBackground = Ivory,
    surface = DeepGreen, onSurface = Ivory,
    secondary = SoftGreen,
)
private val LightScheme = lightColorScheme(
    primary = DeepGreen, onPrimary = Ivory,
    background = Cream, onBackground = EmeraldDark,
    surface = Ivory, onSurface = EmeraldDark,
    secondary = DeepGreen,
)

/** Modern Islamic Luxury — dark & light, gold hairlines, rounded cards. */
@Composable
fun LuxuryTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (dark) DarkScheme else LightScheme, content = content)
}
