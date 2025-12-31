package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface WorkListMapper {
    List<CamelCaseMap> selectWorkInfoByWorkIds(List<String> workIds);

    List<CamelCaseMap> selectTacsStatisticList(Map<String, Object> param);

    Integer selectTacsHistoryListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectTacsHistoryList(Map<String, Object> param);

    List<CamelCaseMap> selectTacsHistoryExcelList(Map<String, Object> param);

    List<CamelCaseMap> selectTacsHistoryEqpList(Map<String, Object> param);

    CamelCaseMap selectMqLog(Map<String, Object> param);
}
