package com.athletemanager.exerciseresult

import jakarta.validation.constraints.DecimalMin
import jakarta.validation.constraints.Digits
import java.math.BigDecimal
import java.util.UUID

data class UpsertExerciseResultRequest(
    val sets: Int? = null,
    val reps: Int? = null,
    @field:DecimalMin("0.0")
    @field:Digits(integer = 8, fraction = 2)
    val weight: BigDecimal? = null,
    val distance: BigDecimal? = null,
    val time: Int? = null,
    val notes: String? = null,
    @field:DecimalMin("0.0")
    @field:Digits(integer = 8, fraction = 2)
    val concentricLoad: BigDecimal? = null,
    @field:DecimalMin("0.0")
    @field:Digits(integer = 8, fraction = 2)
    val eccentricLoad: BigDecimal? = null,
    @field:DecimalMin("0.0")
    @field:Digits(integer = 8, fraction = 2)
    val isometricLoad: BigDecimal? = null
)

data class ExerciseResultResponse(
    val id: UUID,
    val workoutExerciseId: UUID,
    val sets: Int?,
    val reps: Int?,
    val weight: BigDecimal?,
    val distance: BigDecimal?,
    val time: Int?,
    val notes: String?,
    val concentricLoad: BigDecimal?,
    val eccentricLoad: BigDecimal?,
    val isometricLoad: BigDecimal?
)
