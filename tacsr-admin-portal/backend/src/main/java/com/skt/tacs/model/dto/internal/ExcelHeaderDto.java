package com.skt.tacs.model.dto.internal;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ExcelHeaderDto {
    private String name;
    private int colspan = 1;
}
