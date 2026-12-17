package com.athletemanager.exercise

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.util.UUID

data class CreateExerciseRequest(
    @field:NotBlank
    @field:Size(max = 255)
    val name: String,
    val description: String? = null,
    val hasSets: Boolean = false,
    val hasReps: Boolean = false,
    val hasWeight: Boolean = false,
    val hasDistance: Boolean = false,
    val hasTime: Boolean = false,
    val durationUnit: DurationUnit = DurationUnit.SECONDS,
    val modality: Modality = Modality.LIVRE,
    val kineoType: KineoType? = null
)

data class ExerciseResponse(
    val id: UUID,
    val name: String,
    val description: String?,
    val hasSets: Boolean,
    val hasReps: Boolean,
    val hasWeight: Boolean,
    val hasDistance: Boolean,
    val hasTime: Boolean,
    val durationUnit: DurationUnit,
    val modality: Modality,
    val kineoType: KineoType?
)

fun Exercise.toResponse() = ExerciseResponse(
    id = this.id!!,
    name = this.name,
    description = this.description,
    hasSets = this.hasSets,
    hasReps = this.hasReps,
    hasWeight = this.hasWeight,
    hasDistance = this.hasDistance,
    hasTime = this.hasTime,
    durationUnit = this.durationUnit,
    modality = this.modality,
    kineoType = this.kineoType
)
