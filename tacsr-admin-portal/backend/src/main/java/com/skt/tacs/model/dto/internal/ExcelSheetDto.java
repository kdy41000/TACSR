package com.skt.tacs.model.dto.internal;

import java.util.List;
import java.util.Map;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ExcelSheetDto {
    private String sheetName;
    private String title;
    private List<List<ExcelHeaderDto>> addHeaders;
    private List<String> headers;
    private List<String> keys;
    private List<? extends Map<String, Object>> dataList;
}
