package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface RmApprovalMapper {
    List<CamelCaseMap> eqpClList();

    List<CamelCaseMap> selectRmStatisticList(Map<String, Object> param);

    Integer selectEmsListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectEmsList(Map<String, Object> param);

    Integer selectRmHistoryListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectRmHistoryList(Map<String, Object> param);
}
