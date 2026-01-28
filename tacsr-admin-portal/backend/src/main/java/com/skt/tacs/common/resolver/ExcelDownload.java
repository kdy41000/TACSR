package com.skt.tacs.common.resolver;

import java.io.IOException;
import java.net.URLEncoder;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.Map;

import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.CreationHelper;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.streaming.SXSSFSheet;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;

import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletResponse;

import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;

@Slf4j
public class ExcelDownload {
    public void exportXlsx(ExcelFileDto fileDto, HttpServletResponse response) throws Exception {
        var fileName = getExcelFileName(fileDto.getFileName());
        try (var workbook = new SXSSFWorkbook(200)) {
            var createHelper = workbook.getCreationHelper();
            var styles = createStyles(workbook);
            for (var sheetDto : fileDto.getSheets()) {
                var sheet = workbook.createSheet(sheetDto.getSheetName());
                int[] maxLen = writeSheet(sheet, sheetDto, styles, createHelper);
                applyColumnWidth(sheet, maxLen);
            }

            response.setContentType("application/octet-stream");
            response.setHeader("Content-Disposition", "attachment; filename=\"" + fileName + "\"");
            response.setHeader("X-Content-Type-Options", "nosniff");

            try (ServletOutputStream os = response.getOutputStream()) {
                log.info("Excel write start");
                workbook.write(os);
                log.info("Excel write end");
            }
        }
    }

    private String getExcelFileName(String orgFileName) throws Exception {
        var fileName = (orgFileName != null && !orgFileName.isEmpty()) ? orgFileName : "export";
        fileName += "_" + new SimpleDateFormat("yyyyMMddHHmmss").format(new Date()) + ".xlsx";
        return URLEncoder.encode(fileName, "UTF-8").replaceAll("\\+", "%20");
    }

    private Map<String, CellStyle> createStyles(Workbook workbook) {
        var styles = new LinkedHashMap<String, CellStyle>();

        var title = workbook.createCellStyle();
        var fontTitle = workbook.createFont();
        fontTitle.setFontName("Noto Serif CJK KR");
        fontTitle.setFontHeightInPoints((short) 20);
        fontTitle.setBold(true);
        title.setFont(fontTitle);
        title.setAlignment(HorizontalAlignment.CENTER);
        title.setVerticalAlignment(VerticalAlignment.CENTER);
        styles.put("title", title);

        var header = workbook.createCellStyle();
        header.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        header.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        setBorder(header);
        header.setAlignment(HorizontalAlignment.CENTER);
        header.setVerticalAlignment(VerticalAlignment.CENTER);
        header.setWrapText(true);
        styles.put("header", header);

        var body = workbook.createCellStyle();
        setBorder(body);
        body.setAlignment(HorizontalAlignment.CENTER);
        body.setVerticalAlignment(VerticalAlignment.CENTER);
        body.setWrapText(false);
        styles.put("body", body);

        var keyColumn = workbook.createCellStyle();
        keyColumn.cloneStyleFrom(body);
        keyColumn.setFillForegroundColor(IndexedColors.RED.getIndex());
        keyColumn.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        styles.put("keyColumn", keyColumn);

        return styles;
    }

    private void setBorder(CellStyle style) {
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
    }

    private int[] writeSheet(Sheet sheet, ExcelSheetDto dto,
            Map<String, CellStyle> styles, CreationHelper createHelper) throws IOException {
        int rowIdx = 0;
        int colCount = dto.getHeaders().size();
        int[] maxLen = new int[colCount];

        SXSSFSheet sxSheet = (SXSSFSheet) sheet;
        Row row = sheet.createRow(rowIdx++);

        for (int i = 0; i < dto.getHeaders().size(); i++) {
            String header = dto.getHeaders().get(i);
            Cell cell = row.createCell(i);
            cell.setCellValue(dto.getHeaders().get(i));
            cell.setCellStyle(styles.get("header"));

            maxLen[i] = header.length();
        }

        sheet.setAutoFilter(new CellRangeAddress(
                row.getRowNum(),
                row.getRowNum(),
                0,
                dto.getHeaders().size() - 1
        ));
        sheet.createFreezePane(0, 1);

        CellStyle dateStyle = sheet.getWorkbook().createCellStyle();
        dateStyle.cloneStyleFrom(styles.get("body"));
        dateStyle.setDataFormat(
                createHelper.createDataFormat().getFormat("yyyy-MM-dd")
        );

        for (var data : dto.getDataList()) {
            row = sheet.createRow(rowIdx++);

            for (int i = 0; i < dto.getKeys().size(); i++) {
                Cell cell = row.createCell(i);
                Object value = data.get(dto.getKeys().get(i));
                String text = "";
                if (value instanceof Number n) {
                    cell.setCellValue(n.doubleValue());
                    cell.setCellStyle(styles.get("body"));
                    text = n.toString();
                } else if (value instanceof Date d) {
                    cell.setCellValue(d);
                    cell.setCellStyle(dateStyle);
                    text = "yyyy-MM-dd";
                } else {
                    cell.setCellValue(value != null ? value.toString() : "");
                    cell.setCellStyle(styles.get("body"));
                    text = value != null ? value.toString() : "";
                }

                if (text.length() > maxLen[i]) {
                    maxLen[i] = text.length();
                }
            }

            if (rowIdx % 200 == 0) {
                sxSheet.flushRows(200);
            }
        }

        return maxLen;
    }

    private void applyColumnWidth(Sheet sheet, int[] maxLen) {
        for (int i = 0; i < maxLen.length; i++) {
            int width = (int) (maxLen[i] * 256 * 1.2);
            width = Math.max(width, 8 * 256);
            width = Math.min(width, 50 * 256);

            sheet.setColumnWidth(i, width);
        }
    }
}
