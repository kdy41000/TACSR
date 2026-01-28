package com.skt.tacs.service;

import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.common.utils.StringUtils;
import com.skt.tacs.mapper.EqpMgmtMapper;
import com.skt.tacs.mapper.SystemMapper;
import com.skt.tacs.messaging.RabbitMqQueueManager;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.model.entity.CamelCaseMap;
import com.skt.tacs.security.authentication.JwtUtil;


@Slf4j
@Service
@RequiredArgsConstructor
public class EqpMgmtService {
    private final EqpMgmtMapper eqpMgmtMapper;
    private final SystemMapper systemMapper;
    private final RabbitMqQueueManager queueManager;
    private final JwtUtil jwtUtil;
    private final Pattern ipv4Reg = Pattern.compile("^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.)"
        + "{3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$");

    public TableResponse<?> eqpList(Map<String, Object> param) {
        param.put("isExcelDownload", false);
        TableResponse<?> tableResponse = new TableResponse<>();
        tableResponse.setTotalCount(eqpMgmtMapper.selectEqpTotalCount(param));
        tableResponse.setItems((List<CamelCaseMap>) eqpMgmtMapper.selectEqpList(param));
        tableResponse.setTimestamp(new Date());
        return tableResponse;
    }

    public void downloadExcelEqpList(Map<String, Object> param, HttpServletResponse response) throws Exception {
        param.put("isExcelDownload", true);
        var lists = eqpMgmtMapper.selectEqpList(param);
        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("연동장비관리리스트");
        sheetDto.setTitle("연동장비관리리스트");
        sheetDto.setHeaders(
                Arrays.asList("국사", "벤더", "장비군", "(상위)장비ID", "(상위)장비명", "(상위)장비 IP", "장비ID", "장비명", "EMS의 장비명", "장비 IP",
                        "장비 IP_2", "장비 IP_3"));
        sheetDto.setKeys(Arrays.asList("mtsoNm", "splyBpNm", "eqpClNm", "emsId", "emsNm", "emsIp", "eqpId", "eqpNm",
                "eqpEmsNm", "repIpAddr",
                "repIpAddr2", "repIpAddr3"));
        sheetDto.setDataList(lists);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("연동장비관리");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public Map<String, Object> checkIp(Map<String, Object> param) {
        Map<String, Object> resultMap = new HashMap<String, Object>();
        String ip = (String) param.get("repIpAddr");
        String ip1 = (String) param.get("repIpAddr1");
        String ip2 = (String) param.get("repIpAddr2");
        String ip3 = (String) param.get("repIpAddr3");
        String ip4 = (String) param.get("repIpAddr4");
        String ip5 = (String) param.get("repIpAddr5");
        if (StringUtils.isNotEmpty(ip)) {
            if (!ipv4Reg.matcher(ip).matches()) {
                resultMap.put("validation", ip);
                return resultMap;
            }
        }
        if (StringUtils.isNotEmpty(ip1)) {
            if (!ipv4Reg.matcher(ip1).matches()) {
                resultMap.put("validation", ip1);
                return resultMap;
            }
        }
        if (StringUtils.isNotEmpty(ip2)) {
            if (!ipv4Reg.matcher(ip2).matches()) {
                resultMap.put("validation", ip2);
                return resultMap;
            }
        }

        if (StringUtils.isNotEmpty(ip3)) {
            if (!ipv4Reg.matcher(ip3).matches()) {
                resultMap.put("validation", ip3);
                return resultMap;
            }
        }

        if (StringUtils.isNotEmpty(ip4)) {
            if (!ipv4Reg.matcher(ip4).matches()) {
                resultMap.put("validation", ip4);
                return resultMap;
            }
        }

        if (StringUtils.isNotEmpty(ip5)) {
            if (!ipv4Reg.matcher(ip5).matches()) {
                resultMap.put("validation", ip5);
                return resultMap;
            }
        }

        resultMap.put("eqpList", eqpMgmtMapper.selectEqpListByIp(param));
        return resultMap;
    }

    @Transactional
    public Boolean eqpMgmtCreate(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        param.put("eqpId", eqpMgmtMapper.getMaxEqpId());
        var result = eqpMgmtMapper.insertEqp(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean eqpMgmtModify(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        var confCnt = eqpMgmtMapper.selectEmsMqConfCount(param);
        log.info("emsMqConf count: {}", confCnt);
        if (confCnt > 0) {
            eqpMgmtMapper.updateEmsMqConfIp(param);
        }
        var result = eqpMgmtMapper.updateEqp(param);
        return result > 0 ? true : false;
    }

    @Transactional
    public Boolean eqpMgmtDelete(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        param.put("userId", userId);
        try {
            eqpMgmtMapper.deleteEqp(param);
            eqpMgmtMapper.deleteEqpApiKeys(param);
            var lists = systemMapper.selectEmsMqNm(param);
            if (lists.size() > 0) {
                param.put("managementType", "DELETE");
                for (var data: lists) {
                    param.put("workMqName", data.get("workMqNm"));
                    param.put("realMqName", data.get("realMqNm"));
                    queueManager.deleteMessageQueueContainer(param);
                }
                systemMapper.deleteEmsMqConf(param);
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
