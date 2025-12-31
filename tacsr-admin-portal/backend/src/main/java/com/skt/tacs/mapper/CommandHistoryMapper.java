package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface CommandHistoryMapper {
    int selectLinkEqpTreeListCount(Map<String, Object> param);
   
    List<CamelCaseMap> selectLinkEqpTreeList(Map<String, Object> param);

    List<CamelCaseMap> selectCommandMonitoringScgwList(Map<String, Object> param);

    List<CamelCaseMap> selectCommandMonitoringEmsList(Map<String, Object> param);

    long selectRefreshCount(Map<String, Object> param);

    void insertRefreshConf(Map<String, Object> param);

    void updateRefreshConf(Map<String, Object> param);

    void deleteRefreshConf(Map<String, Object> param);
}
