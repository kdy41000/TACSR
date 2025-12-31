package com.skt.tacs.common.resolver;

import java.text.SimpleDateFormat;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DateUtil;

public class ExcelUpload {
    public Object getCellValue(Cell cell) {
        String value = "";
        switch (cell.getCellType()) {
            case BOOLEAN:
                return cell.getBooleanCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    var date = cell.getDateCellValue();
                    return new SimpleDateFormat("yyyy-MM-dd").format(date);
                } else {
                    value = cell.getNumericCellValue() % 1 == 0 ? String.valueOf((long) cell.getNumericCellValue())
                            : String.valueOf(cell.getNumericCellValue());
                    return value;
                }
            case STRING:
                return cell.getStringCellValue();
            default:
                return value;
        }
    }
}
