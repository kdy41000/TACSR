package com.skt.tacs.service;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.mapper.CommonFunctionMapper;
import com.skt.tacs.model.entity.CamelCaseMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class CommonFunctionService {
    private final CommonFunctionMapper commonFunctionMapper;

    public List<CamelCaseMap> getCodeList(Map<String, Object> paramMap) {
        return commonFunctionMapper.selectCodeList(paramMap);
    }
}
