package com.skt.tacs.model.dto.response;

import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RestUtilResponse {
    public Map<String, Object> map;
    public int resultStatusCode;
}
