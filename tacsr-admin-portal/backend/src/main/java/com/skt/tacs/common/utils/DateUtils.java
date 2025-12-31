package com.skt.tacs.common.utils;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

import org.apache.commons.lang3.StringUtils;

public class DateUtils {
    /**
     * Should set these static final variables into Common table or
     * Constant Variables Class Set Static final variables : BASE_DATE_FORMAT
     */
    private static final String BASE_DATE_FORMAT = "yyyy-MM-dd HH:mm:ss";

    /**
     * get Current DateTime with BASE_DATE_FORMAT
     *
     * @return the String
     */
    public static String getDate() {
        return getDate(DateUtils.BASE_DATE_FORMAT);
    }

    /**
     * <pre>
     * get Current DateTime with specific Date Format
     * </pre>
     *
     * @param dateFormat
     * @return
     */
    public static String getDate(final String dateFormat) {
        return DateUtils.convertDateFormat(new Date(), new SimpleDateFormat(dateFormat, Locale.KOREA));
    }

    /**
     * <pre>
     * nextDays일 이후의 일자정보를 얻는다.
     * </pre>
     *
     * @param nextDays
     * @param dateFormat
     * @return
     */
    public static String getNextDate(final int nextDays, final String dateFormat) {
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.DATE, nextDays);
        return DateUtils.convertDateFormat(cal.getTime(), new SimpleDateFormat(dateFormat));
    }

    /**
     * <pre>
     * srcDateFormat 형으로 지정된 일자 정보를 trgDateFormat형태로 변경
     * </pre>
     *
     * @param sourceString
     * @param srcDateFormat
     * @param trgDateFormat
     * @return the String
     */
    public static String convertDateFormat(final String sourceString, final String srcDateFormat,
            final String trgDateFormat) {
        if (sourceString == null || StringUtils.isEmpty(sourceString) || sourceString.startsWith("0000")
                || sourceString.startsWith("00:00")) {
            return "";
        }
        Date sourceDate = null;
        try {
            sourceDate = new SimpleDateFormat(srcDateFormat).parse(sourceString);
        } catch (ParseException e) {
            return "";
        }
        return DateUtils.convertDateFormat(sourceDate, new SimpleDateFormat(trgDateFormat));
    }

    /**
     * <pre>
     * 일자 정보(yyyyMMddHHmmss)를 지정된 포멧으로 변경
     * </pre>
     *
     * @param sourceString
     * @param dateFormat
     * @return the String
     */
    public static String convertDateFormat(final String sourceString, final String dateFormat) {
        Date sourceDate = null;

        try {
            sourceDate = new SimpleDateFormat("yyyyMMddHHmmss").parse(sourceString);
        } catch (ParseException e) {
            return "";
        }
        return DateUtils.convertDateFormat(sourceDate, new SimpleDateFormat(dateFormat));
    }

    /**
     * <pre>
     * 일자 정보(yyyyMMddHHmmss)를 지정된 포멧으로 변경
     * </pre>
     *
     * @param sourceDate
     * @param dateFormat
     * @return the String
     */
    public static String convertDateFormat(final Date sourceDate, final String dateFormat) {
        return DateUtils.convertDateFormat(sourceDate, new SimpleDateFormat(dateFormat));
    }

    /**
     * <pre>
     * get format converted Date string with specific Date Format
     * </pre>
     *
     * @param sourceDate
     * @param dateForm
     * @return the String
     */
    public static String convertDateFormat(final Date sourceDate, final SimpleDateFormat dateForm) {
        return dateForm.format(sourceDate);
    }

    /**
     * <pre>
     * 지정된 포맷의 시간정보에 특정시간을 더하거나 빼서 시간정보를 리턴한다.
     * </pre>
     *
     * @param sourceDate
     * @param dateFormat
     * @param field
     * @param amount
     * @return
     */
    public static String addTime(final String sourceDate, final String dateFormat, final int field, final int amount) {
        Date date = new Date();
        try {
            date = new SimpleDateFormat(dateFormat).parse(sourceDate);
        } catch (ParseException e) {
            return null;
        }
        Calendar cal = Calendar.getInstance();
        cal.setTime(date);
        cal.add(field, amount);
        return new SimpleDateFormat(dateFormat).format(cal.getTime());
    }

    /**
     * 기간 선택시 선택한 기간(일별, 주별, 월별)에 따른 검색 기간 조건( 1개월, 3개월, 6개월) 여부 검사
     * 검색 시작일이 검색 종료일 보다 이 후 일경우 false 리턴 이외의 조건엔 true.
     *
     * @param startDate
     * @param term
     * @param endDate
     * @return
     */
    public static boolean getDateDiff(final String startDate, final int term, final String endDate) {
        if (startDate == null || "".equals(startDate) || endDate == null || "".equals(endDate)) {
            return false;
        }

        int sYear = Integer.parseInt(startDate.substring(0, 4));
        int sMonth = Integer.parseInt(startDate.substring(4, 6)) - 1;
        int sDay = Integer.parseInt(startDate.substring(6, 8));

        int eYear = Integer.parseInt(endDate.substring(0, 4));
        int eMonth = Integer.parseInt(endDate.substring(4, 6)) - 1;
        int eDay = Integer.parseInt(endDate.substring(6, 8));
        Calendar sDate = Calendar.getInstance();
        sDate.set(sYear, sMonth + term, sDay);

        Calendar eDate = Calendar.getInstance();
        eDate.set(eYear, eMonth, eDay);

        if (sDate.compareTo(eDate) > 0) {
            return false;
        }

        return true;
    }

    /**
     *
     * <pre>
     * 날짜 유효성 체크
     * </pre>
     *
     * @param str
     * @return
     */
    public static boolean isDateCheck(final String str) {
        return str.matches("^((19|20)\\d\\d)?([- /.])?(0[1-9]|1[012])([- /.])?(0[1-9]|[12][0-9]|3[01])$");
    }

    /**
     * 두 날짜 사이의 연도 차이를 가져온다.
     *
     * @param year
     * @param month
     * @param date
     * @return
     */
    public static int getYearsDiff(final int year, final int month, final int date) {
        Calendar releaseCal = Calendar.getInstance();
        Calendar todayCal = Calendar.getInstance();

        releaseCal.set(year, month - 1, date);
        todayCal.setTime(new Date());

        int diff = todayCal.get(Calendar.YEAR) - releaseCal.get(Calendar.YEAR);
        if (releaseCal.get(Calendar.MONTH) > todayCal.get(Calendar.MONTH)
                || (releaseCal.get(Calendar.MONTH) == todayCal.get(Calendar.MONTH)
                        && releaseCal.get(Calendar.DATE) > todayCal.get(Calendar.DATE))) {
            diff--;
        }
        return diff;
    }

    /**
     * 특정 날짜부터 현재시간까지의 경과시간
     * 
     * @param startDate
     * @return
     */
    public static String convertDelayTime(final Date startDate) {
        String strDelayTime = "";

        if (startDate != null) {
            Date today = new Date();

            long msecPerMinute = 1000 * 60;
            long msecPerHour = msecPerMinute * 60;
            long msecPerDay = msecPerHour * 24;

            long interval = today.getTime() - startDate.getTime();

            long days = (long) Math.floor(interval / msecPerDay);
            interval = interval - (days * msecPerDay);

            long hours = (long) Math.floor(interval / msecPerHour);
            interval = interval - (hours * msecPerHour);

            long minutes = (long) Math.floor(interval / msecPerMinute);
            interval = interval - (minutes * msecPerMinute);

            if (days > 0) {
                strDelayTime += String.valueOf(days) + "일 ";
            }
            if (hours > 0) {
                strDelayTime += String.valueOf(hours) + "시간 ";
            }
            if (minutes > 0) {
                strDelayTime += String.valueOf(minutes) + "분";
            }
        }
        return strDelayTime;
    }

    public static String convertDelayTimeMinute(final Long lngMin) {
        return convertDelayTimeMinute(lngMin != null ? lngMin.intValue() : 0);
    }

    public static String convertDelayTimeMinute(final int min) {
        String str = "";

        if (Math.floor(min / 60) >= 1) {
            Integer te = (int) Math.floor(min / 60);
            str += te.toString() + "시간 ";

            if (te >= 24) {
                Integer de = (int) Math.floor(te / 24);
                str = de + "일 ";
                str += (te % 24) + "시간 ";
            }
        }

        if (str.isEmpty() || min % 60 != 0) {
            Integer te = min % 60;
            str += te.toString() + "분";
        }

        return str;
    }
}
