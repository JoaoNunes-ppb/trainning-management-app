package com.athletemanager.exerciseresult

import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.ValueSource
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean
import java.math.BigDecimal
import java.util.UUID

class DecimalLoadApiValidationTest {
    private val service = mockk<ExerciseResultService>()
    private val validator = LocalValidatorFactoryBean().apply { afterPropertiesSet() }
    private val mockMvc: MockMvc = MockMvcBuilders
        .standaloneSetup(ExerciseResultController(service))
        .setValidator(validator)
        .build()

    @AfterEach
    fun closeValidator() {
        validator.close()
    }

    @ParameterizedTest
    @ValueSource(strings = ["-1", "14.555"])
    fun `result API rejects negative and over-precision loads`(weight: String) {
        mockMvc.perform(
            put("/api/workout-exercises/${UUID.randomUUID()}/result")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"weight":$weight}"""),
        ).andExpect(status().isBadRequest)
    }

    @Test
    fun `result API passes a two-decimal load through without rounding`() {
        val workoutExerciseId = UUID.randomUUID()
        val response = ExerciseResultResponse(
            id = UUID.randomUUID(),
            workoutExerciseId = workoutExerciseId,
            sets = null,
            reps = null,
            weight = BigDecimal("14.59"),
            distance = null,
            time = null,
            notes = null,
            concentricLoad = null,
            eccentricLoad = null,
            isometricLoad = null,
        )
        every {
            service.upsert(workoutExerciseId, any())
        } returns response

        mockMvc.perform(
            put("/api/workout-exercises/$workoutExerciseId/result")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"weight":14.59}"""),
        ).andExpect(status().isOk)

        verify {
            service.upsert(workoutExerciseId, match { it.weight == BigDecimal("14.59") })
        }
    }
}
