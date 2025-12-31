/* ---------------------------------------
	Filename: common.js
	Description : 
	Author	: mobigen
	date	: 2023-08-03
	비고 : 동작용 샘플
  --------------------------------------- */

/* GNB */
function gnbUI() {
  $(".header .gnb-link").on("mouseenter touchend", function (e) {
    e.stopPropagation();

    if ($("header").hasClass("header-m")) {
      $("header").removeClass("open");
    } else {
      $("header").addClass("open");
      $(".top-search").removeClass("open"); //상단검색창닫기
      $(".submenu").css("display", "block");
    }
  });

  $(".header .gnb-link").on("click touchend", function (e) {
    e.preventDefault();
    e.stopPropagation();
    if ($("header").hasClass("header-m")) {
      $("header").removeClass("open");

      var $this = $(this);
      var _parent = $this.parent();
      if (!_parent.hasClass("current")) {
        $(".gnb > li").removeClass("current").find(".submenu").hide();
        _parent.addClass("current").find(".submenu").show();
      }
    } else {
    }
  });

  // 접근성 초점
  $("body").on("focusin", function () {
    if ($("header").hasClass("header-m")) {
    } else {
      if ($("header .gnb-area nav a").is(":focus")) {
        $("header").addClass("open");
      } else {
        $("header").removeClass("open");
      }
    }
  });

  // 서브메뉴 영역 닫기
  $("nav").on("mouseleave", function () {
    $("header").removeClass("open");
  });

  // 서브 메뉴 클릭시 current 삭제 및 추가
  $(".submenu li").on("click touchend", function () {
    $(".submenu li").removeClass("current");
    $(this).addClass("current").parent().parent().addClass("current").siblings().removeClass("current");

    $("header").addClass("header-sub");
    $("main").addClass("main-sub");
    $(".nav").removeClass("open");
    $("body").removeClass("no-scroll");
  });
}

$(document).ready(function () {
  gnbUI();

  // 모바일 header 영역
  $(".logo").on("click", function () {
    $("header").removeClass("header-sub");
    $("main").removeClass("main-sub");
  });

  // 모바일 class 추가 삭제
  if (window.innerWidth >= 1024) {
    $("header").removeClass("header-m");
    $(".nav").removeClass("open");
    //$("body").removeClass("no-scroll");
    $("main").removeClass("main-m");
    $(".top-search").removeClass("open");
  } else {
    $("header").addClass("header-m");
    $("main").addClass("main-m");
  }

  // 모바일 메뉴 클릭시 nav 열기/닫기
  $(".btn-menu").on("click", function () {
    $(".nav").addClass("open");
    $("body").addClass("no-scroll");
  });

  $(".btn-close").on("click", function () {
    $(".nav").removeClass("open");
    $("body").removeClass("no-scroll");
  });

  // 모바일 검색영역 닫힌 형태로 로드
  if (window.innerWidth < 768) {
    $(".dropdown-toggle").removeClass("active"); // 접기 버튼 클래스 제거
    $(".dropdown-container").removeClass("open"); // 모바일에선 상세검색 접힘
  }
});

// 플로팅버튼 scroll fixed
function floatingStop(){
  var scrollBottom = $(document).height() - $(window).height() - $(".footer").outerHeight() + 164;
  var scrollTopOffset = $(this).scrollTop();
  if(scrollTopOffset >= scrollBottom){
    $(".floating-button-wrap").addClass("stop");
  }else {
    $(".floating-button-wrap").removeClass("stop");
  }
}

$(window).resize(function () {
  // 모바일 class 추가 삭제
  if (window.innerWidth >= 1024) {
    $("header").removeClass("header-m");
    $("header").removeClass("open"); //PC용 메뉴
    $("main").removeClass("main-m");
    $(".nav").removeClass("open"); //M용 메뉴
  } else {
    $("header").addClass("header-m");
    $("header").removeClass("header-invert"); //PC용 헤더반전(사이트맵)
    $("header").removeClass("open"); //PC용 메뉴
    $("main").addClass("main-m");
    $(".sitemap").removeClass("open"); //모바일에서는 사이트맵 none
  }

  floatingStop();
});

$(function () {
  /* 자주쓰는 메뉴 열기 */
  $(".btn-favorite").on('click touchend', function(){    
    if ($(".favorite-tooltip").hasClass("open") == true){

      $(".favorite-tooltip").removeClass("open");
      $(".favorite-menu").slideUp();
      $(this).removeClass("active");
      $(this).attr('title','자주쓰는 메뉴 열기');
		} else {
      $(".favorite-tooltip").addClass("open");
      $(".favorite-menu").slideDown();
      $(this).addClass("active");
      $(this).attr('title','자주쓰는 메뉴 닫기');
		} 
  });

  // 상단으로 이동 버튼
	var goTop = $(".mu-btn-go-top");
  // 스크롤시 상단으로 이동 버튼show
  $(window).scroll(function(){
    if($(window).scrollTop() > 200){
      goTop.addClass("show");
    }else{
      goTop.removeClass("show");
    }
  });
  // 로딩완료시 상단으로 이동 버튼show
  $(document).ready( function(){
    if($(window).scrollTop() > 200){
      goTop.addClass("show");
    }
  });
  // 맨위로가기
  goTop.click(function(e){
    e.preventDefault();	
    $('html, body').animate({scrollTop: 0}, 100);
  });

  // 퀵메뉴
  function floatingUI() {
    var uiHeight = $(document).height() - $(window).height() - $("footer").height() // footer height
    var floating = $(".floating-button-wrap");

    $(window).scroll(function(){
      var scroll_height = $(window).scrollTop(); // 스크롤높이값
                        
      if ($(window).scrollTop() >= uiHeight) { // window 스크롤Top 값이 uiHeight 값보다 크거나 같을때 
        var move = $(window).scrollTop() - uiHeight + 40  // window 스크롤Top 빼기 uiHeight(footer의 구한 값)을 빼준 변수 
          floating.css({
          bottom: move + "px"
        });
      } else {
        floating.css({
        bottom: 20 + "px"
        });
      }
    })
  }

  $(document).ready(function () {
    floatingUI()
  });
  $(window).resize(function() {
    floatingUI()
  });

  // 구독신청 팝업 열기
  $(".btn-subscribe").on("click", function() {
    window.open('글로벌뉴스_K-SURE보고서_국가보고서_보고서구독신청_dialog.html', '보고서 구독신청', 'width=400px, height=350px');
  })

  /* 상단 통합검색창 클릭시 */
  $(".btn-search").on("click", function () {
    $(".top-search").toggleClass("open");
    $("body").addClass("no-scroll"); //기획,디자인 문의 후
  });

  $(".top-search .mu-btn-close").on("click", function () {
    $(".top-search").removeClass("open");
    $("body").removeClass("no-scroll"); //기획,디자인 문의 후
  });

  /* 메뉴전체보기 클릭시 */
  $(".btn-sitemap").on("click", function () {
    if ($(".sitemap").hasClass("open") == true) {
      $(".sitemap").removeClass("open");
      $("header").removeClass("header-invert");
      $(this).attr("title", "전체메뉴 열기");
      $("body").removeClass("no-scroll"); //기획,디자인 문의 후
    } else {
      $(".sitemap").addClass("open");
      $("header").addClass("header-invert");
      $(this).attr("title", "전체메뉴 닫기");
      $("body").addClass("no-scroll"); //기획,디자인 문의 후
    }
  });

  /* 통합검색 : 모바일에서만 탭형식으로 변경됨 */
  $(".search-recommend-tab a").on("click", function() {
    var $tab = $(".search-recommend-group");
    var idx = $(this).parent().index();
    var $current = $tab.children(".search-recommend-info");
    $current.hide().eq(idx).show();
    $(this).parent().addClass("active").siblings(".active").removeClass("active"); //클릭한 요소에 active
  })

  /* TAB */
  $(".tab-area .tab-link").click(function (e) {
    e.preventDefault();

    var $tab = $(this).closest(".tab-area");
    var idx = $(this).parent().index();
    var $current = $tab.children(".mu-tab-body");
    $current.children(".mu-tab-cont").removeClass("active").eq(idx).addClass("active");
    $(this).parent().addClass("active").siblings(".active").removeClass("active"); //클릭한 요소에 active
  });

  /* selectbox */
  $(".mu-selectbox .mu-value").click(function (e) {
    e.preventDefault();
    if ($(this).parent().hasClass("disabled") == true) {
      return false;
    }

    $(this).next(".mu-list").slideToggle("fast");
    $(this).parent().toggleClass("on");

    $(this)
      .next(".mu-list")
      .find("button")
      .click(function () {
        $(this).parent().addClass("active").siblings().removeClass("active");
        $(this).parent().parent().hide();
        $(this).parent().parent().parent().removeClass("on");
        $(this).parent().parent().siblings(".mu-value").html($(this).html());
      });
  });

  /* document 영역 클릭시 */
  $("body").click(function (e) {
    if (!$(".mu-selectbox").has(e.target).length) $(".mu-selectbox").removeClass("on").find(".mu-list").hide();
    if (!$(".favorite-tooltip").has(e.target).length) $(".favorite-tooltip").removeClass("open"); 
  });

  // modal popup
  $(document).on("click", ".mu-modal-open", function () {
    var url = $(this).attr("aria-controls");
    $(this).closest(".mu-modal").fadeOut("fast");
    $("#" + url)
      .fadeIn("fast")
      .css("display", "flex");
    $("body").addClass("no-scroll");
    return false;
  });
  $(document).on("click", ".mu-dialog-close .mu-btn-close, .mu-dialog-cancel, .mu-alert-close .mu-btn-close, .mu-alert-cancel", function () {
    $(this).closest(".mu-modal").fadeOut("fast");
    $("body").removeClass("no-scroll");
    return false;
  });

  // tooltip
  $(document).on("click", ".mu-tooltip-btn", function (e) {
    e.stopPropagation();
    $(this).toggleClass("active");
    $(this).siblings(".mu-tooltip-popover").toggleClass("open");
  });
  $(document).on("click", ".mu-tooltip-close .mu-btn-close", function () {
    $(this).closest(".mu-tooltip-btn").removeClass("active");
    $(this).closest(".mu-tooltip-popover").removeClass("open");
  });
  // tooltip 외부영역 클릭시
  $(document).mouseup(function (e) {
    if ($(".mu-tooltip").has(e.target).length === 0) {
      $(".mu-tooltip").find(".mu-tooltip-btn").removeClass("active");
      $(".mu-tooltip").find(".mu-tooltip-popover").removeClass("open");
    }
  });

  // accordion
  $(".mu-accordion-title, .mu-accordion-btn").on("click", function (e) {
    e.preventDefault();

    var accordion = $(this).closest(".mu-accordion-item");

    if (accordion.hasClass("active") == true) {
      accordion.children(".mu-accordion-body").slideUp();
      accordion.removeClass("active");
      $(this).attr("title", "펼치기");
    } else {
      accordion.children(".mu-accordion-body").slideToggle();
      accordion.addClass("active");
      $(this).attr("title", "접기");
    }
  });

  // 모바일에서 접기/펼치기 기능 dropdown-wrapper
  $(".dropdown-toggle").on("click", function () {
    var url = $(this).attr("aria-controls");

    if ($(this).hasClass("active") == true) {
      $(this).removeClass("active");
      $("#" + url).removeClass("open");
    } else {
      $(this).addClass("active");
      $("#" + url).addClass("open");
    }
  });
});







    



$(function () {
  /* TAB */
  $(".mu-tab li").click(function (e) {
    e.preventDefault();

    var idx = $(this).index();
    var $current = $(this).parent().parent().next(".mu-tab-body");
    $current.children(".mu-tab-cont").removeClass("active").eq(idx).addClass("active");
    $(this).addClass("active").siblings(".active").removeClass("active"); //클릭한 요소에 active
  });

  //datepicker
  $(".mu-datepicker .mu-input").datepicker({
    showOn: "both", //이미지로 사용 button , both : 엘리먼트와 이미지 동시사용
    buttonText: "",
    monthNames: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
    monthNamesShort: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
    //dayNamesMin: ["일","월","화","수","목","금","토"],
    yearSuffix: "년",
    dateFormat: "yy-mm-dd",
    buttonText: "날짜선택", //버튼에 표시되는 텍스트 2022-01-27 감리수정
    showMonthAfterYear: true,
    changeMonth: true,
    changeYear: true,
  });

  /* selectbox */
  $(".mu-selectbox .mu-value").click(function (e) {
    e.preventDefault();
    if ($(this).parent().hasClass("disabled") == true) {
      return false;
    }

    $(this).next(".mu-list").slideToggle("fast");
    $(this).parent().toggleClass("on");

    $(this)
      .next(".mu-list")
      .children("li")
      .click(function () {
        if ($(this).hasClass("disabled") == true) {
          //return false;
        } else if ($(this).children().hasClass("mu-checkbox") == true) {
          //return false;
          //$(this).parent().siblings(".mu-value").text($(this).children(".mu-checkbox").children("input:checked").siblings("label").text() + " 외 1개");
        } else {
          $(this).parent().siblings(".mu-value").text($(this).text());

          $(this).addClass("active").siblings().removeClass("active");
          $(this).parent().hide();
          $(this).parent().parent().removeClass("on");
        }
      });
  });

  /* selectbox 외에 영역 클릭시 */
  $("body").click(function (e) {
    if (!$(".mu-selectbox").has(e.target).length) $(".mu-selectbox").find(".mu-list").hide();
  });

  // modal popup
  $(document).on("click", ".mu-modal-open", function () {
    var url = $(this).attr("aria-controls");
    $(this).closest(".mu-modal").fadeOut("fast");
    $("#" + url).fadeIn("fast").css("display", "flex");
    $("body").addClass("no-scroll");
    return false;
  });
  $(document).on("click", ".mu-dialog-close .mu-btn-close, .mu-dialog-cancel, .mu-alert-close .mu-btn-close, .mu-alert-cancel", function () {
    $(this).closest(".mu-modal").fadeOut("fast");
    $("body").removeClass("no-scroll");
    return false;
  });

  // tooltip
  $(document).on("click", ".mu-tooltip-btn", function (e) {
    e.stopPropagation();
    $(this).siblings(".mu-tooltip-popover").toggleClass("open");
  });
  $(document).on("click", ".mu-tooltip-close .mu-btn-close", function () {
    $(this).closest(".mu-tooltip-popover").removeClass("open");
  });
  // tooltip 외부영역 클릭시
  $(document).mouseup(function (e) {
    if ($(".mu-tooltip").has(e.target).length === 0) {
      $(".mu-tooltip").find(".mu-tooltip-popover").removeClass("open");
    }
  });

  //dropdown 토글
	$(".dropdown .mu-btn").on("click", function(){
		$(this).parent().toggleClass("dropdown-show");
		$(this).parent().siblings().removeClass("dropdown-show");
	});
	$(".dropdown-close-btn").on("click", function(){
		$(this).closest(".dropdown").toggleClass("dropdown-show");
		$(this).closest(".dropdown").siblings().removeClass("dropdown-show");
	});
});