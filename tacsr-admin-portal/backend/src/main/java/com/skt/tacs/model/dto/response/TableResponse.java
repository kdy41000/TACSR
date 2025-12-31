package com.skt.tacs.model.dto.response;

import java.util.Collections;
import java.util.Date;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TableResponse<T> {
    private Integer totalCount;
    private List<?> items;
    private Date timestamp;

    public TableResponse<T> empty() {
        TableResponse<T> response = new TableResponse<>();
        response.setTotalCount(0);
        response.setItems(Collections.emptyList());
        response.setTimestamp(new Date());
        return response;
    }
}
