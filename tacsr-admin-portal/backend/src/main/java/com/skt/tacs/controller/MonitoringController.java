package com.skt.tacs.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.exception.ParamValidator;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.service.MonitoringService;

/**
 * @class : MonitoringController
 * @package : com.skt.tacs.controller
 * @see : 모니터링 관련 컨트롤러
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/monitoring")
public class MonitoringController {
    private final MonitoringService monitoringService;
    
    // 에러 코드 상수
    private static final String ERROR_CODE_REAL_TIME_REFRESH_LIMIT_EXCEEDED = "REAL_TIME_REFRESH_LIMIT_EXCEEDED";

    /**
     * 모니터링 데이터 조회 (Legacy /cims/monitoring/get과 동일한 기능)
     * 
     * @param param 조회 조건
     * @return 모니터링 데이터 (SecureG/W + EMS)
     */
    @PostMapping("/commandMonitoringList")
    public ApiResponse<?> commandMonitoringList(@RequestBody Map<String, Object> param, HttpServletRequest request) {
        var validator = ParamValidator.of(param);
        validator.rule("deviceList", java.util.List.class, false); // 장비 목록
        validator.rule("commandUser", String.class, false); // 사용자명
        validator.rule("equipName", String.class, false); // 장비명
        validator.rule("searchType", String.class, false); // 조회 타입 (time/count)
        validator.rule("searchTime", String.class, false); // 조회 시간 (분)
        validator.rule("rowPerPage", String.class, false); // 페이지당 행수
        validator.rule("interval", String.class, false); // 자동갱신 간격
        validator.rule("isMonitoring", Boolean.class, false); // 모니터링 상태
        validator.validate();

        try {
            Map<String, Object> result = monitoringService.getCommandMonitoringList(param, request);
            if (result == null) {
                return ApiResponse.fail(
                    "현재 10초 갱신 중인 사용자가 10명 이상이기 때문에 10초 갱신이 불가능 합니다.",
                    HttpStatus.TOO_MANY_REQUESTS,
                    ERROR_CODE_REAL_TIME_REFRESH_LIMIT_EXCEEDED
                );
            }
            
            return ApiResponse.ok(result);
        } catch (Exception e) {
            return ApiResponse.fail("모니터링 데이터 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    /**
     * 모니터링 장비 선택 모달용 3레벨 트리 구조 데이터 조회
     * 
     * AUDIT_EVNT_LOG와 LINK_EQP 테이블에서 링크타입 → 국사 → 장비 순서로 3단계 계층 구조를 구성하여 반환
     * - Level 1 (Link Type): LNKG_TYP_CD, LNKG_TYP_NM 기준으로 링크타입별 그룹핑 (group: 'LNKG_TYP')
     * - Level 2 (Office): MTSO_ID, MTSO_NM 기준으로 국사별 그룹핑 (group: 'MTSO') 
     * - Level 3 (Equipment): EQP_NM 기준으로 개별 장비 (group: 'EQP')
     * @return 3레벨 트리 구조로 구성된 장비 목록
     *         - data: 트리 노드 배열 (각 노드는 key, title, children, group 속성 포함)
     *         - totalCount: 전체 장비 수량
     */
    @PostMapping("/linkEqpTreeList")
    public ApiResponse<?> linkEqpTreeList(@RequestBody(required = false) Map<String, Object> param) {
        try {
            Map<String, Object> result = monitoringService.getLinkEqpTreeList();
            return ApiResponse.ok(result);
        } catch (Exception e) {
            return ApiResponse.fail("장비 트리 조회 중 오류가 발생했습니다: " + e.getMessage());
        }
    }
}
