package com.skt.tacs.model.dto.response;

import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CardResponse<T> {
    private Map<String, Object> searchParam;
    private List<?> items;
    private Date timestamp;

    public CardResponse<T> empty(Map<String, Object> searchParam) {
        CardResponse<T> response = new CardResponse<>();
        response.setSearchParam(searchParam);
        response.setItems(Collections.emptyList());
        response.setTimestamp(new Date());
        return response;
    }
}
