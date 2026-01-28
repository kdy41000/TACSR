package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface SampleMapper {
    Integer selectTotalCount();

    List<CamelCaseMap> selectGrid1(Map<String, Object> param);

    List<CamelCaseMap> selectGrid2(Map<String, Object> param);

    List<CamelCaseMap> selectExcelList(Map<String, Object> param);

    List<CamelCaseMap> selectNotExistsEmsMqList();

    List<CamelCaseMap> selectExistsEmsMqList();
}
