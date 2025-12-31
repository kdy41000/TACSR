package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface AuditLogMapper {
    int selectAuditLogListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectAuditLogList(Map<String, Object> param);
    
    // 사용안함. codeStore로 대체
    List<CamelCaseMap> selectCodeListForAuditLog(Map<String, Object> param);
}
