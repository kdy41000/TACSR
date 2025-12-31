package com.skt.tacs.model.dto.internal;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ExcelFileDto {
    private String fileName;
    private List<ExcelSheetDto> sheets;
}
