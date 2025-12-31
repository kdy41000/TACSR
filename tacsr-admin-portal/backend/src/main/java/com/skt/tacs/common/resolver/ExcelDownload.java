package com.skt.tacs.common.resolver;

import java.io.ByteArrayOutputStream;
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
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.ss.util.RegionUtil;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletResponse;

import com.skt.tacs.model.dto.internal.ExcelFileDto;
import com.skt.tacs.model.dto.internal.ExcelSheetDto;

public class ExcelDownload {
    public void exportXlsx(ExcelFileDto fileDto, HttpServletResponse response) throws Exception {
        var fileName = getExcelFileName(fileDto.getFileName());
        try (var workbook = new XSSFWorkbook()) {
            var createHelper = workbook.getCreationHelper();
            var styles = createStyles(workbook);

            for (var sheetDto : fileDto.getSheets()) {
                var sheet = workbook.createSheet(sheetDto.getSheetName());
                writeSheet(sheet, sheetDto, styles, createHelper);
                autoSizeColumns(sheet, sheetDto.getHeaders().size());
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            byte[] excelBytes = out.toByteArray();
            response.setContentType("application/octet-stream");
            response.setHeader("Content-Disposition", "attachment; filename=\"" + fileName + "\"");
            response.setHeader("X-Content-Type-Options", "nosniff");

            ServletOutputStream os = response.getOutputStream();
            os.write(excelBytes);
            os.flush();
            os.close();
        }
    }

    private String getExcelFileName(String orgFileName) throws Exception {
        var fileName = (orgFileName != null && !orgFileName.isEmpty()) ? orgFileName : "export";
        fileName += "_" + new SimpleDateFormat("yyyyMMddHHmmss").format(new Date()) + ".xlsx";
        return URLEncoder.encode(fileName, "UTF-8").replaceAll("\\+", "%20");
    }

    private Map<String, CellStyle> createStyles(XSSFWorkbook workbook) {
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
        body.setWrapText(true);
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

    private void writeSheet(Sheet sheet, ExcelSheetDto dto,
            Map<String, CellStyle> styles, CreationHelper createHelper) {
        var rowIdx = 0;
        Row row;
        Cell cell;

        // row = sheet.createRow(rowIdx++);
        // row.setHeight((short) 650);
        // cell = row.createCell(0);
        // cell.setCellValue(dto.getTitle());
        // cell.setCellStyle(styles.get("title"));
        //
        // var titleRegion = new CellRangeAddress(0, 0, 0, dto.getHeaders().size() - 1);
        // sheet.addMergedRegion(titleRegion);
        // applyBorderToMergedRegion(titleRegion, sheet);

        // if (dto.getAddHeaders() != null) {
        //     for (var group : dto.getAddHeaders()) {
        //         row = sheet.createRow(rowIdx);
        //         var colIdx = 0;

        //         for (var i = 0; i < dto.getHeaders().size(); i++) {
        //             cell = row.createCell(i);
        //             cell.setCellStyle(styles.get("header"));
        //         }

        //         for (var h : group) {
        //             var prevIdx = colIdx;
        //             var endIdx = colIdx + h.getColspan() - 1;

        //             var region = new CellRangeAddress(rowIdx, rowIdx, prevIdx, endIdx);
        //             sheet.addMergedRegion(region);
        //             cell = row.getCell(prevIdx);
        //             cell.setCellValue(h.getName());
        //             applyBorderToMergedRegion(region, sheet, styles.get("header"));

        //             colIdx += h.getColspan();
        //         }
        //         rowIdx++;
        //     }
        // }
        //

        row = sheet.createRow(rowIdx++);
        for (var i = 0; i < dto.getHeaders().size(); i++) {
            cell = row.createCell(i);
            cell.setCellValue(dto.getHeaders().get(i));
            cell.setCellStyle(styles.get("header"));
        }

        
        var filterRange = new CellRangeAddress(
            row.getRowNum(),
                row.getRowNum(),
                0,
                dto.getHeaders().size() - 1
            );
        sheet.setAutoFilter(filterRange);
        sheet.createFreezePane(0, 1);

        for (var data : dto.getDataList()) {
            row = sheet.createRow(rowIdx++);
            for (int i = 0; i < dto.getKeys().size(); i++) {
                cell = row.createCell(i);
                var value = data.get(dto.getKeys().get(i));

                if (value instanceof Number) {
                    cell.setCellValue(((Number) value).doubleValue());
                } else if (value instanceof Date) {
                    var dateStyle = sheet.getWorkbook().createCellStyle();
                    dateStyle.cloneStyleFrom(styles.get("body"));
                    dateStyle.setDataFormat(createHelper.createDataFormat().getFormat("yyyy-MM-dd"));
                    cell.setCellValue((Date) value);
                    cell.setCellStyle(dateStyle);
                    continue;
                } else {
                    cell.setCellValue(value != null ? value.toString() : "");
                }

                cell.setCellStyle(styles.get("body"));
            }
        }
    }

    private void autoSizeColumns(Sheet sheet, int count) {
        for (var i = 0; i < count; i++) {
            sheet.autoSizeColumn(i);
            var width = sheet.getColumnWidth(i) + 1024;
            sheet.setColumnWidth(i, Math.min(width, 65279));
        }
    }

    private void applyBorderToMergedRegion(CellRangeAddress region, Sheet sheet) {
        RegionUtil.setBorderTop(BorderStyle.THIN, region, sheet);
        RegionUtil.setBorderBottom(BorderStyle.THIN, region, sheet);
        RegionUtil.setBorderLeft(BorderStyle.THIN, region, sheet);
        RegionUtil.setBorderRight(BorderStyle.THIN, region, sheet);
    }

    private void applyBorderToMergedRegion(CellRangeAddress region, Sheet sheet, CellStyle style) {
        for (var r = region.getFirstRow(); r <= region.getLastRow(); r++) {
            var row = sheet.getRow(r);
            if (row == null) {
                row = sheet.createRow(r);
            }
            for (int c = region.getFirstColumn(); c <= region.getLastColumn(); c++) {
                var cell = row.getCell(c);
                if (cell == null) {
                    cell = row.createCell(c);
                }
                cell.setCellStyle(style);
            }
        }
        applyBorderToMergedRegion(region, sheet);
    }
}
