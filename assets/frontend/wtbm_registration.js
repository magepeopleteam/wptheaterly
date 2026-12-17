(function ($) {

    function wtbm_loader( text ){
        return `<h5>${text}</h5>`
    }

    $(document).on('click', '.wtbm_booking_date_date_card', function () {
        $('#wtbm_bookingDateSelector .wtbm_booking_date_date_card').removeClass('active');
        $(this).addClass('active');
        wtbm_time_slot_click_make_empty( 'wtbm_date' );


        let wtbm_movieSection = $("#wtbm_movieSection");
        let date = $(this).data('date').trim();
        let wtbm_dateFormated = new Date(date);
        let options = { month: 'short', day: '2-digit' };
        let wtbm_formatted = wtbm_dateFormated.toLocaleDateString('en-US', options) + ", " + wtbm_dateFormated.getFullYear().toString().slice(-2);
        $("#wtbm_summaryDateDisplay").text(wtbm_formatted);
        $("#wtbm_summeryDate").val(date);
        wtbm_movieSection.empty();
        $("#wtbm_hallSection").fadeOut();
        $("#wtbm_seatSection").fadeOut();
        wtbm_movieSection.append( wtbm_loader( 'Movie Loading...' ) );

        $.ajax({
            url: wtbm_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'wtbm_get_movies_data_by_date',
                date: date,
                nonce: wtbm_ajax.nonce,
            },
            success: function(response) {

                if( response.data  ) {
                    wtbm_movieSection.html(response.data);
                }else{
                    wtbm_movieSection.html( '<h6>No Movies Found</h6>');
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', error);
            }
        });
    });

    $(document).on('click', '.wtbm_single_movie_booking_date_card', function () {
        $('.wtbm_single_movie_booking_date_card').removeClass('active');
        $(".wtbm_theater_show_times").empty();
        $(this).addClass('active');

        $("#wtbm_single_movie_seats").empty();
        // $("#wtbm_single_movie_booking_card").fadeOut();

        let date = $(this).data('date').trim();
        let movieId = $("#wtbm_summeryMovieId").val().trim();
        $.ajax({
            url: wtbm_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'wtbm_get_single_theater_show_time_data',
                date: date,
                movie_id: movieId,
                nonce: wtbm_ajax.nonce,
            },
            success: function(response) {
                if( response.data  ) {
                    // wtbm_displayHallsList.html(response.data);
                    $("#wtbm_summeryTheaterId").val( response.data.theater_id );
                    $("#wtbm_summeryTime").val( response.data.show_time );
                    $("#wtbm_theater_show_times").html( response.data.theater_show_times );
                    $("#wtbm_single_movie_seats").html( response.data.seat_maps );
                }else{
                    $("#wtbm_theater_show_times").html( '<h6>No Time Slot Found</h6>');
                }
                $("#wtbm_hallSection").fadeIn();
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', error);
            }
        });
    });

    $(document).on('click', '.wtbm_booking_movie_card', function () {

        $("#wtbm_seatSection").fadeOut();

        let click_btn = 'wtbm_movie';
        wtbm_time_slot_click_make_empty( click_btn );
        let movi_poster_url = $(this).find('.wtbm_booking_movies_poster img').attr("src");
        let movie_name = $(this).attr('data-movie-name').trim();
        let movie_duration = $(this).attr('data-movie-duration').trim();
        let movie_poster = movi_poster_url;
        // The card's data-* values can also come from post content: build the summary with
        // .text()/.attr() so a movie name or duration is never parsed as markup.
        let selectedMovie = $('<div class="selected-movie"></div>')
            .append($('<img />').attr({ src: movi_poster_url || '', alt: movie_name }))
            .append(
                $('<div class="selected-movie-info"></div>')
                    .append($('<div id="wtbm_movieName"></div>').text(movie_name))
                    .append($('<div id="wtbm_movieDuration"></div>').text(movie_duration))
            );

        $('.wtbm_booking_movie_card').removeClass('wtbm_movieActive');
        $(this).addClass('wtbm_movieActive');
        let movie_id = $(this).attr('data-movie-id').trim();

        $("#wtbm_summeryMovieId").val(movie_id);

        $("#wtbm_hallSection").fadeIn();

        let wtbm_displayHallsList = $("#wtbm_displayHallsList");
        wtbm_displayHallsList.empty();
        wtbm_displayHallsList.append( wtbm_loader( 'Show Time Loading...' ) );

        let activeDate = $('#wtbm_bookingDateSelector .wtbm_booking_date_date_card.active').data('date');
        $.ajax({
            url: wtbm_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'wtbm_get_theater_show_time_data',
                date: activeDate,
                movie_id: movie_id,
                nonce: wtbm_ajax.nonce,
            },
            success: function(response) {
                if( response.data  ) {
                    wtbm_displayHallsList.html(response.data);
                    $("#wtbm_selectedMovieDisplay").empty().append( selectedMovie );
                }else{
                    wtbm_displayHallsList.html( '<h6>No Movies Found</h6>');
                }
                $("#wtbm_hallSection").fadeIn();
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', error);
            }
        });
    });

    $(document).on('click', '.wtbm_timeSlot', function () {
        let this_class = $(this);
        let click_btn = 'time_slot'
        wtbm_time_slot_click_make_empty( click_btn );

        $("#wtbm_seatSection").fadeOut();
        $(".wtbm_timeSlot").removeClass( 'selected' );
        this_class.addClass('selected');

        let theaterId = $(this).attr('data-wtbm-theater').trim();
        let movieTimeSlot = $(this).attr('data-time-slot').trim();
        let theaterName = $(this).attr('data-wtbm-theater-name').trim();
        let movieDate = $('#wtbm_bookingDateSelector .wtbm_booking_date_date_card.active').data('date');
        let timeSlotDisplay = $(this).text();

        $("#wtbm_summeryTheaterId").val(theaterId);
        $("#wtbm_summeryTime").val(movieTimeSlot);

        $("#wtbm_summaryTheaterName").text(theaterName);
        $("#wtbm_summaryTimeSlot").text(timeSlotDisplay);

        let wtbm_seat_loader = $("#wtbm_seat_loader");
        wtbm_seat_loader.fadeIn();
        wtbm_seat_loader.empty();
        wtbm_seat_loader.append( wtbm_loader( 'Seat Map Loading...' ) );

        let activeMovieId = $(".wtbm_booking_movie_card.wtbm_movieActive").data("movie-id");

        $.ajax({
            url: wtbm_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'wtbm_get_theater_seat_map_data',
                theater_id: theaterId,
                activeMovieId: activeMovieId,
                movie_time_slot: movieTimeSlot,
                movie_date: movieDate,
                nonce: wtbm_ajax.nonce,
            },
            success: function(response) {
                wtbm_seat_loader.fadeOut();
                if( response.data  ) {
                    $("#wtbm_seatsGrid").html(response.data.wtbm_seatMaps);
                }else{
                    $("#wtbm_seatsGrid").html( '<h6>No Movies Found</h6>');
                }
                $("#wtbm_seatSection").fadeIn();
                $("#wtbm_hallSection").fadeIn();
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', error);
            }
        });

    });

    $(document).on('click', '.wtbm_single_timeSlot', function () {
        let this_class = $(this);
        let click_btn = 'time_slot'
        wtbm_time_slot_click_make_empty( click_btn );

        $("#wtbm_seatSection").fadeOut();
        $("#wtbm_single_movie_booking_card").fadeIn();

        $(".wtbm_single_timeSlot").removeClass( 'selected' );
        this_class.addClass('selected');

        let theaterId = $(this).attr('data-wtbm-theater').trim();
        let movieTimeSlot = $(this).attr('data-time-slot').trim();
        let theaterName = $(this).attr('data-wtbm-theater-name').trim();
        // let movieDate = $('#wtbm_bookingSingleMovieDate .wtbm_booking_date_date_card.active').data('date');
        let movieDate = $('#wtbm_bookingSingleMovieDate .wtbm_single_movie_booking_date_card.active').data('date');
        let timeSlotDisplay = $(this).text();

        $("#wtbm_summeryTheaterId").val(theaterId);
        $("#wtbm_summeryTime").val(movieTimeSlot);

        $("#wtbm_summaryTheaterName").text(theaterName);
        $("#wtbm_summaryTimeSlot").text(timeSlotDisplay);

        let wtbm_seat_loader = $("#wtbm_seat_loader");
        wtbm_seat_loader.fadeIn();
        wtbm_seat_loader.empty();
        wtbm_seat_loader.append( wtbm_loader( 'Seat Map Loading...' ) );

        // let activeMovieId = $(".wtbm_booking_movie_card.wtbm_movieActive").data("movie-id");
        let activeMovieId = $("#wtbm_summeryMovieId").val();

        $.ajax({
            url: wtbm_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'wtbm_get_theater_seat_map_data',
                theater_id: theaterId,
                activeMovieId: activeMovieId,
                movie_time_slot: movieTimeSlot,
                movie_date: movieDate,
                nonce: wtbm_ajax.nonce,
            },
            success: function(response) {
                wtbm_seat_loader.fadeOut();
                if( response.data  ) {
                    $("#wtbm_single_movie_seats").html(response.data.wtbm_seatMaps);
                }else{
                    $("#wtbm_seatsGrid").html( '<h6>No Movies Found</h6>');
                }
                $("#wtbm_seatSection").fadeIn();
                $("#wtbm_hallSection").fadeIn();
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', error);
            }
        });

    });


    let wtbm_seatBooked = [];
    let wtbm_seatBookedName = [];
    let wtbm_total_price = 0;
    let wtbm_total_seat_count = 0;

    $(document).on( 'click', '.wtbm_mappedSeat', function (e) {
        e.preventDefault();

        let $this = $(this);
        let parent = $('#wtbm_registrationContainer');
        const seatId = $(this).attr('id');
        const price = parseFloat($(this).data('price'));
        const seatNum = $(this).attr('data-seat-num');

        let is_floating = false;

        if (wtbm_seatBooked.includes( seatId ) ) {
            wtbm_seatBooked = wtbm_seatBooked.filter(seat => seat !== seatId);
            $("#"+seatId).children().css('background-color', '#2e8708');
            wtbm_total_price = wtbm_total_price - price;
            wtbm_total_seat_count--;

        } else {
            wtbm_seatBooked.push(seatId);
            $("#"+seatId).children().css('background-color', '#667eea');
            wtbm_total_price = wtbm_total_price + price;
            wtbm_total_seat_count++;

            parent.find("#wtbm_adminTicketPurchaseBtn").text('PURCHASE TICKET');
            parent.find("#wtbm_download_ticket").empty();

            is_floating = true;
        }

        if (wtbm_seatBookedName.includes(seatNum)) {
            wtbm_seatBookedName = wtbm_seatBookedName.filter(seatName => seatName !== seatNum );
        } else {
            wtbm_seatBookedName.push( seatNum );
        }

        const seatSummary = wtbm_seatBookedName.join(", ");
        const seatSummaryIds = wtbm_seatBooked.join(", ");

        $("#wtbm_summaryQuantity").text( wtbm_total_seat_count );
        $("#wtbm_summaryTotal").text( wtbm_total_price+''+wtbm_ajax.wc_currency_symbol );

    // .text(seatSummary)

        $("#wtbm_summeryTotalAmount").val( wtbm_total_price );
        $("#wtbm_summerySeatNumber").val( seatSummary );
        $("#wtbm_summerySeatIds").val( seatSummaryIds );

        $("#wtbm_registrationSidebar").fadeIn();


        // $("#wtbm_summarySeats").text(seatSummary);

        if( is_floating ){
            wtbm_selected_seat_floting_add( seatSummary, $this );
        }else{
            $("#wtbm_summarySeats").text(seatSummary);
        }


        let theaterId = $("#wtbm_summeryTheaterId").val().trim();
        let apply_pricing_rules = $('input[name="wtbm_apply_pricing_rules"]').val();
        let bookingDate = $("#wtbm_summeryDate").val().trim();
        let bookingTime = $("#wtbm_summeryTime").val().trim();
        let action = 'wtbm_apply_pricing_rules_total_price';

        if( apply_pricing_rules === 'yes' ) {
            const booking_data = {
                action: action,
                theater_id: theaterId,
                booking_date: bookingDate,
                booking_time: bookingTime,
                total_amount: wtbm_total_price,
                seat_count: wtbm_total_seat_count,
                nonce: wtbm_ajax.nonce,
            };
            // console.log( booking_data );
            $.ajax({
                type: 'POST',
                url: wtbm_ajax.ajax_url,
                data: booking_data,
                dataType: 'json',

                beforeSend: function () {
                    console.log('Request sending...');
                },

                success: function (response) {
                    if (response.success) {
                        $("#wtbm_summaryTotal").text(response.data.rules_price + '' + wtbm_ajax.wc_currency_symbol);
                    } else {
                        console.error('Server Error:', response.data);
                        alert(response.data || 'Something went wrong!');
                    }
                },
                error: function (xhr, status, error) {
                    console.error('AJAX Error:', error);
                    console.error('Status:', status);
                    console.error('Response:', xhr.responseText);

                    if (xhr.status === 0) {
                        alert('Network error! Check your internet.');
                    } else if (xhr.status == 404) {
                        alert('Requested URL not found (404)');
                    } else if (xhr.status == 500) {
                        alert('Internal Server Error (500)');
                    } else {
                        alert('Unexpected error: ' + error);
                    }
                }
            });
        }


    });

    function wtbm_selected_seat_floting_add( seatSummary, $this ){
        let source = $this;
        let target = $("#wtbm_summarySeats");
        let sourcePos = source.offset();
        let targetPos = target.offset();
        let floatingDiv = source.clone().addClass("wtbm_selected_seat_floating");
        $("body").append(floatingDiv);
        floatingDiv.css({
            top: sourcePos.top,
            left: sourcePos.left,
            width: source.outerWidth()
        });
        floatingDiv.animate({
            top: targetPos.top + 20,
            left: targetPos.left + 20,
            opacity: 0.2
        }, 800, function () {
            $(this).remove();
            target.empty().append($('<span></span>').text(seatSummary));
        });
    }
    function wtbm_time_slot_click_make_empty( click_btn ){

        if(  click_btn === 'wtbm_date' ){
            let selectMovie = `<div id="wtbm_movieName" ></div>
                                <div id="wtbm_movieDuration">Select a movie</div>`;
            $("#wtbm_selectedMovieDisplay").html( selectMovie );
        }

        if( click_btn === 'wtbm_movie' || click_btn === 'wtbm_date' ){
            $("#wtbm_summaryTheaterName").text( '—' );
            $("#wtbm_summaryTimeSlot").text('—');
            $("#wtbm_summeryTheaterId").val( '' );
            $("#wtbm_summeryTime").val( '' );
        }

        $("#wtbm_summaryQuantity").text( 0 );
        $("#wtbm_summaryTotal").text( 0+''+wtbm_ajax.wc_currency_symbol );
        $("#wtbm_summarySeats").text('—' );

        $("#wtbm_summeryTotalAmount").val( 0 );
        $("#wtbm_summerySeatNumber").val( "" );
        $("#wtbm_summerySeatIds").val( "" );
        wtbm_seatBooked = [];
        wtbm_seatBookedName = [];
        wtbm_total_price = 0;
        wtbm_total_seat_count = 0;

    }

    $(document).on( 'click', '#wtbm_ticketPurchaseBtn', function (e) {

        let movieId = $("#wtbm_summeryMovieId").val().trim();
        let theaterId = $("#wtbm_summeryTheaterId").val().trim();
        let bookingDate = $("#wtbm_summeryDate").val().trim();
        let bookingTime = $("#wtbm_summeryTime").val().trim();
        let totalAmount = $("#wtbm_summeryTotalAmount").val().trim();
        let userName = $("#wtbm_getUserName").val().trim();
        let userPhoneNum = $("#wtbm_getUserPhone").val().trim();

        // let wtbm_seatBookedNameStr = $("#wtbm_summerySeatNumber").val().trim();
        let wtbm_seatBookedNameStr = JSON.stringify( wtbm_seatBookedName );
        let wtbm_seatBookedIds = JSON.stringify( wtbm_seatBooked );
        let wtbm_summerySeatIds = $("#wtbm_summerySeatIds").val().trim();
        // console.log( wtbm_summerySeatNumber, wtbm_summerySeatIds );

        if ( wtbm_total_seat_count === 0 ) {
            alert('Please select any Seats');
            return;
        }
        if (userName === '') {
            alert('Please enter name');
            return;
        }
        if (userPhoneNum === '') {
            alert('Please enter phone number');
            return;
        }

        let button = $(this);
        let action = 'wtbm_theater_ticket_booking';
        const booking_data = {
            action: action,
            movie_id: movieId,
            theater_id: theaterId,
            booking_date: bookingDate,
            booking_time: bookingTime,
            total_amount: totalAmount,
            seat_count: wtbm_total_seat_count,
            seat_names: wtbm_seatBookedNameStr,
            booked_seat_ids: wtbm_seatBookedIds,
            userName: userName,
            userPhoneNum: userPhoneNum,
            nonce: wtbm_ajax.nonce,
        };
        // console.log( booking_data );
        $.ajax({
            type: 'POST',
            url: wtbm_ajax.ajax_url,
            data: booking_data,
            beforeSend: function () {
                button.text('Adding...');
            },
            success: function (response) {
                if (response.success) {
                    button.text('Added to Cart ✅');
                    setTimeout(  function () {
                        button.text('Process Checkout')
                    },1000);

                    wtbm_seatBooked = [];
                    wtbm_seatBookedName = [];
                    wtbm_total_price = 0;
                    wtbm_total_seat_count = 0;

                    window.location.href = wtbm_ajax.site_url+'/checkout/';
                } else {
                    alert(response.data);
                    button.text('Add to Cart');
                }
            }
        });

    });


    $(document).on( 'click', '#wtbm_adminTicketPurchaseBtn', function (e) {

        let movieId = $("#wtbm_summeryMovieId").val().trim();
        let theaterId = $("#wtbm_summeryTheaterId").val().trim();
        let bookingDate = $("#wtbm_summeryDate").val().trim();
        let bookingTime = $("#wtbm_summeryTime").val().trim();
        let totalAmount = $("#wtbm_summeryTotalAmount").val().trim();
        let userName = $("#wtbm_getUserName").val().trim();
        let userPhoneNum = $("#wtbm_getUserPhone").val().trim();

        let wtbm_seatBookedNameStr = JSON.stringify( wtbm_seatBookedName );
        let wtbm_seatBookedIds = JSON.stringify( wtbm_seatBooked );

        if (movieId === '') {
            alert('Please select any movie');
            return;
        }

        if (bookingTime === '') {
            alert('Please select show time');
            return;
        }

        if ( wtbm_total_seat_count === 0 ) {
            alert('Please select any Seats');
            return;
        }

        if (userName === '') {
            alert('Please enter name');
            return;
        }
        if (userPhoneNum === '') {
            alert('Please enter phone number');
            return;
        }

        let button = $(this);
        let booking_btn_text = button.text();
        let action = 'wtbm_theater_ticket_booking_admin';
        if( booking_btn_text === 'PURCHASE TICKET' ) {
            const booking_data = {
                action: action,
                movie_id: movieId,
                theater_id: theaterId,
                booking_date: bookingDate,
                booking_time: bookingTime,
                total_amount: totalAmount,
                seat_count: wtbm_total_seat_count,
                seat_names: wtbm_seatBookedNameStr,
                booked_seat_ids: wtbm_seatBookedIds,
                userName: userName,
                userPhoneNum: userPhoneNum,
                nonce: wtbm_ajax.nonce,
            };


            $.ajax({
                type: 'POST',
                url: wtbm_ajax.ajax_url,
                data: booking_data,
                beforeSend: function () {
                    button.text('Adding...');
                },
                success: function (response) {
                    if (response.success) {
                        button.text('Added to Cart ✅');
                        setTimeout(function () {
                            button.text('BOOKING COMPLEATED')
                        }, 1000);

                        wtbm_seatBooked = [];
                        wtbm_seatBookedName = [];
                        wtbm_total_price = 0;
                        wtbm_total_seat_count = 0;

                        if (response.data.seat_map) {
                            $("#wtbm_seatsGrid").empty();
                            $("#wtbm_seatsGrid").html(response.data.seat_map);
                            $("#wtbm_download_ticket").html(response.data.pdf_url_btn);
                        } else {
                            $("#wtbm_seatsGrid").html('<h6>No Movies Found</h6>');
                        }

                        $("#wtbm_summaryTotal").text(response.data.wtbm_total_price);

                    } else {
                        alert(response.data);
                        button.text('Add to Cart');
                    }
                }
            });
        }else{
            alert('Select Theater Ticket First');
        }

    });


    let wtbmWelcomepopup = $('#wtbm_pa-welcome-popup');

    if ( wtbmWelcomepopup.length ) {
        wtbmWelcomepopup.fadeIn(300); // Show popup with animation

        wtbmWelcomepopup.find('.wtbm_pa_close').on('click', function() {
            wtbmWelcomepopup.fadeOut(200);
        });

        wtbmWelcomepopup.on('click', function(e) {
            if ($(e.target).is(wtbmWelcomepopup)) {
                wtbmWelcomepopup.fadeOut(200);
            }
        });
    }





}(jQuery));
