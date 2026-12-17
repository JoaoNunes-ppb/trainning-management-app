package com.athletemanager.workoutexercise

import com.athletemanager.exerciseresult.UpsertExerciseResultRequest
import jakarta.validation.Validation
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import java.math.BigDecimal
import java.util.UUID

class DecimalLoadValidationTest {
    private val validator = Validation.buildDefaultValidatorFactory().validator

    @Test
    fun `planned and result loads accept up to two decimal places`() {
        val planned = AddWorkoutExerciseRequest(
            exerciseId = UUID.randomUUID(),
            orderIndex = 0,
            weightExpected = BigDecimal("14.50"),
            concentricLoad = BigDecimal("14.50"),
        )
        val result = UpsertExerciseResultRequest(
            weight = BigDecimal("14.50"),
            concentricLoad = BigDecimal("14.50"),
        )

        assertThat(validator.validate(planned)).isEmpty()
        assertThat(validator.validate(result)).isEmpty()
    }

    @Test
    fun `planned loads reject negative and over-precision values`() {
        val request = AddWorkoutExerciseRequest(
            exerciseId = UUID.randomUUID(),
            orderIndex = 0,
            weightExpected = BigDecimal("-0.01"),
            concentricLoad = BigDecimal("14.555"),
        )

        assertThat(validator.validate(request).map { it.propertyPath.toString() })
            .contains("weightExpected", "concentricLoad")
    }

    @Test
    fun `result loads reject negative and over-precision values`() {
        val request = UpsertExerciseResultRequest(
            weight = BigDecimal("-0.01"),
            eccentricLoad = BigDecimal("14.555"),
        )

        assertThat(validator.validate(request).map { it.propertyPath.toString() })
            .contains("weight", "eccentricLoad")
    }
}
