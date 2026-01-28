package com.skt.tacs.service;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Paths;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import org.apache.commons.io.FileUtils;
import org.apache.poi.EncryptedDocumentException;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.WorkbookFactory;

import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skt.tacs.common.resolver.ExcelDownload;
import com.skt.tacs.common.resolver.ExcelUpload;
import com.skt.tacs.common.utils.EncryptUtil;
import com.skt.tacs.mapper.SampleMapper;
import com.skt.tacs.mapper.SystemMapper;
import com.skt.tacs.messaging.RabbitMqQueueManager;
import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.model.dto.response.TableResponse;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class SampleService {
    private final JwtUtil jwtUtil;
    private final SampleMapper sampleMapper;
    private final ObjectMapper objectMapper;
    private final SystemMapper systemMapper;
    private final RabbitMqQueueManager queueManager;

    public ApiResponse<?> grid1(Map<String, Object> param) {
        var totalCount = sampleMapper.selectTotalCount();
        var items = sampleMapper.selectGrid1(param);
        var tableResponse = new TableResponse<>(totalCount, items, new Date());
        return ApiResponse.ok(tableResponse);
    }

    public ApiResponse<?> grid2(Map<String, Object> param) {
        var totalCount = sampleMapper.selectTotalCount();
        var items = sampleMapper.selectGrid2(param);
        var tableResponse = new TableResponse<>(totalCount, items, new Date());
        return ApiResponse.ok(tableResponse);
    }

    public void downloadExcel(
            Map<String, Object> param, HttpServletResponse response) throws Exception {
        var lists = sampleMapper.selectExcelList(param);

        var sheetDto = new ExcelSheetDto();
        sheetDto.setSheetName("CIMS이력조회");
        sheetDto.setTitle("CIMS이력조회");
        sheetDto.setHeaders(Arrays.asList("ID", "이름", "이메일", "나이", "생성일"));
        sheetDto.setKeys(Arrays.asList("id", "name", "email", "age", "cratedAt"));
        sheetDto.setDataList(lists);

        var fileDto = new ExcelFileDto();
        fileDto.setFileName("CIMS이력조회");
        fileDto.setSheets(Collections.singletonList(sheetDto));

        var excelDownload = new ExcelDownload();
        excelDownload.exportXlsx(fileDto, response);
    }

    public ResponseEntity<?> downloadBulkExcel() {
        var fileName = "명령어일괄등록_샘플.xlsx";
        var resource = new ClassPathResource("doc/" + fileName);
        String encodedFileName = URLEncoder.encode(fileName, StandardCharsets.UTF_8);
        encodedFileName = encodedFileName.replaceAll("\\+", "%20");

        ResponseEntity.BodyBuilder builder = ResponseEntity.ok();
        builder.contentType(MediaType.APPLICATION_OCTET_STREAM);
        builder.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + encodedFileName + "\"");
        ResponseEntity<ClassPathResource> response = builder.body(resource);
        return response;
    }

    public ApiResponse<?> uploadBulkExcel(String token, MultipartFile multipartFile)
            throws EncryptedDocumentException, IOException {
        Map<String, Object> resultMap = new HashMap<String, Object>();
        var originalFileName = multipartFile.getOriginalFilename();
        if (originalFileName.endsWith(".xlsx") || originalFileName.endsWith(".xls")) {
            var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
            resultMap = bulkExcelJob(multipartFile, userId);
        } else {
            return ApiResponse.fail("[xlsx] 확장자만 등록 가능합니다.");
        }

        return ApiResponse.ok(resultMap);
    }

    public Map<String, Object> bulkExcelJob(MultipartFile multipartFile, String userId)
            throws EncryptedDocumentException, IOException {
        var workbook = WorkbookFactory.create(multipartFile.getInputStream());

        var result = new ArrayList<Map<String, String>>();

        var sheet = workbook.getSheetAt(0);
        int total = sheet.getPhysicalNumberOfRows();

        String nowTime = new SimpleDateFormat("yyyyMMddHHmmss").format(new Date());

        ExcelUpload excelUploadResolver = new ExcelUpload();
        for (int i = 1; i < total; i++) {
            Row row = sheet.getRow(i);
            if (null == row) {
                continue;
            }
            String systemType = (String) excelUploadResolver.getCellValue(row.getCell(0));
            String systemVendor = (String) excelUploadResolver.getCellValue(row.getCell(1));
            String equipType = (String) excelUploadResolver.getCellValue(row.getCell(2));
            String commandName = (String) excelUploadResolver.getCellValue(row.getCell(3));
            String commandCode = (String) excelUploadResolver.getCellValue(row.getCell(4));
            String commandGrade = (String) excelUploadResolver.getCellValue(row.getCell(5));
            String description = (String) excelUploadResolver.getCellValue(row.getCell(6));

            HashMap<String, String> map = new HashMap<String, String>();
            map.put("systemType", systemType);
            map.put("systemVendor", systemVendor);
            map.put("equipType", equipType);
            map.put("commandName", commandName);
            map.put("commandCode", commandCode);
            map.put("commandGrade", commandGrade);
            map.put("description", description);
            map.put("updateTime", nowTime);
            map.put("userId", userId);

            result.add(map);
        }

        Map<String, Object> bulkResult = bulkCommand(result);

        Map<String, String> tableParam = new HashMap<String, String>();
        tableParam.put("tableName", "CIMS_C_COMMAND_INFO");

        return bulkResult;
    }

    @Transactional
    private Map<String, Object> bulkCommand(List<Map<String, String>> result) {
        Map<String, Object> bulkResult = new HashMap<String, Object>();
        var bulkList = new ArrayList<>();

        int duplicateCount = 0;
        int totalCount = result.size();
        int insertCount = 0;

        for (Map<String, String> param : result) {
            Map<String, Object> resultMap = new HashMap<String, Object>();
            resultMap.put("systemType", param.get("systemType"));
            resultMap.put("systemVendor", param.get("systemVendor"));
            resultMap.put("equipType", param.get("equipType"));
            resultMap.put("commandName", param.get("commandName"));

            insertCount++;
            resultMap.put("result", "등록 완료");
            bulkList.add(resultMap);
        }

        var tableResponse = new TableResponse<>(bulkList.size(), bulkList, new Date());
        bulkResult.put("grid", tableResponse);

        bulkResult.put("duplicateCount", duplicateCount);
        bulkResult.put("insertCount", insertCount);
        bulkResult.put("totalCount", totalCount);

        return bulkResult;
    }

    public ApiResponse<?> export(Map<String, Object> param) {
        var lists = sampleMapper.selectGrid2(param);
        objectMapper.setSerializationInclusion(JsonInclude.Include.NON_EMPTY);
        String body;
        try {
            body = objectMapper.writeValueAsString(lists);
        } catch (JsonProcessingException e) {
            return ApiResponse.fail(e.getMessage());
        }

        var filePath = Paths.get("/home", "tacs", "DATA3", "EXPORT",
                String.format("%s_%s.json", "idx", "ip"));

        try {
            FileUtils.writeStringToFile(filePath.toFile(), body, StandardCharsets.UTF_8);
        } catch (IOException e) {
            return ApiResponse.fail(e.getMessage());
        }

        return ApiResponse.ok();
    }

    public void restTest(Map<String, Object> param) throws Exception {
        var paramMap = new HashMap<String, Object>();
        paramMap.put("sendKey", "send param");
        // RestUtilResponse result = RestUtil.requestPost(
        //         String.format("http://localhost:8081/api/sample/getRestTest"),
        //         paramMap);
    }

    @Transactional
    public ApiResponse<?> createMqAuto() {
        var lists = sampleMapper.selectNotExistsEmsMqList();
        if (lists == null || lists.isEmpty()) {
            return ApiResponse.ok("처리 대상 없음");
        }

        int success = 0;
        int fail = 0;
        for (var item : lists) {
            try {
                Map<String, Object> param = new HashMap<>();
                param.put("userId", "tacs");
                param.put("eqpId", item.get("eqpId"));
                param.put("repIpAddr", item.get("repIpAddr"));
                param.put("workMqNm",
                    EncryptUtil.getEncryptSha256(
                        String.format("WORK_%s_%s", param.get("eqpId"), param.get("repIpAddr"))
                    )
                );

                param.put("realMqNm",
                    EncryptUtil.getEncryptSha256(
                        String.format("REAL_%s_%s", param.get("eqpId"), param.get("repIpAddr"))
                    )
                );

                param.put("managementType", "CREATE");
                param.put("workMqName", param.get("workMqNm"));
                param.put("realMqName", param.get("realMqNm"));

                queueManager.createMessageQueueContainer(param);
                int result = systemMapper.insertEmsMqConf(param);

                if (result > 0) {
                    success++;
                } else {
                    fail++;
                }
            } catch (Exception e) {
                fail++;
                log.error("MQ 자동 생성 실패 eqpId={}, repIpAddr={}",
                        item.get("eqpId"), item.get("repIpAddr"), e);
            }
        }

        return ApiResponse.ok(Map.of(
            "total", lists.size(),
            "success", success,
            "fail", fail
        ));
    }

    public ApiResponse<?> recreateQuorumQueues() {
        var lists = sampleMapper.selectExistsEmsMqList();
        if (lists == null || lists.isEmpty()) {
            return ApiResponse.ok("처리 대상 없음");
        }

        int success = 0;
        int fail = 0;
        for (var item : lists) {
            String workMqName = item.get("workMqNm").toString();
            String realMqName = item.get("realMqNm").toString();

            Map<String, Object> param = new HashMap<>();
            param.put("userId", "tacs");
            param.put("workMqName", workMqName);
            param.put("realMqName", realMqName);
            
            Map<String, List<byte[]>> backupMap = new HashMap<>();

            // 1. 메세지 백업
            try {
                backupMap.put(workMqName, queueManager.backupQueueMessages(workMqName));
                backupMap.put(realMqName, queueManager.backupQueueMessages(realMqName));
                log.info("[SUCCESS] BACKUP MQ:: workMqNm => {}, realMqNm => {}, workCnt => {}, realCnt => {}",
                    workMqName, realMqName, backupMap.get(workMqName).size(), backupMap.get(realMqName).size());
                Thread.sleep(200);
            } catch (Exception e) {
                fail++;
                log.error("[FAIL] BACKUP MQ:: {}", e.getMessage(), e);
                continue;
            }

            // 2. 큐 삭제
            try {
                param.put("managementType", "DELETE");
                queueManager.deleteMessageQueueContainer(param);
                log.info("[SUCCESS] DELETE MQ:: workMqNm => {}, realMqNm => {}",
                    item.get("workMqNm"), item.get("realMqNm"));
                Thread.sleep(200);
                param.put("managementType", "CREATE");
            } catch (Exception e) {
                fail++;
                log.error("[FAIL] DELETE MQ:: {}", e.getMessage(), e);
                continue;
            }

            // 3. 큐 생성
            try {
                param.put("managementType", "CREATE");
                queueManager.createMessageQueueContainer(param);
                log.info("[SUCCESS] SUCCESS MQ:: workMqNm => {}, realMqNm => {}",
                    item.get("workMqNm"), item.get("realMqNm"));
                Thread.sleep(200);
            } catch (Exception e) {
                fail++;
                log.error("[FAIL] CREATE MQ:: {}", e.getMessage(), e);
                continue;
            }

            // 4. 메세지 복원
            try {
                List<byte[]> workMessages = backupMap.getOrDefault(workMqName, Collections.emptyList());
                List<byte[]> realMessages = backupMap.getOrDefault(realMqName, Collections.emptyList());

                if (!workMessages.isEmpty()) {
                    queueManager.restoreMessagesToQueue(workMqName, workMessages);
                }
                if (!realMessages.isEmpty()) {
                    queueManager.restoreMessagesToQueue(realMqName, realMessages);
                }
                success++;
                log.info("[SUCCESS] RESTORE MQ:: workMqNm => {}, realMqNm => {},"
                    + "restoredWorkCnt => {}, restoredRealCnt => {}",
                    workMqName, realMqName, workMessages.size(), realMessages.size());
            } catch (Exception e) {
                fail++;
                log.error("[FAIL] RESTORE MQ:: {}", e.getMessage(), e);
            }
        }

        return ApiResponse.ok(Map.of(
            "total", lists.size(),
            "success", success,
            "fail", fail
        ));
    }
}
