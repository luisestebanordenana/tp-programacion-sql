package com.culturagamer.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class CheckoutRequest {
    @NotEmpty(message = "El carrito no puede estar vacío")
    @Valid
    private List<ItemCarritoDto> items;
}
