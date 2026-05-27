package com.culturagamer.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ItemCarritoDto {
    @NotNull
    private Long productoId;

    @NotNull
    @Min(1)
    private Integer cantidad;
}
