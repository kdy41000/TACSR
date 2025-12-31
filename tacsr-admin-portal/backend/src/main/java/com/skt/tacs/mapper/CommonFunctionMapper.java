package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface CommonFunctionMapper {
    List<CamelCaseMap> selectCodeList(Map<String, Object> paramMap);
}
