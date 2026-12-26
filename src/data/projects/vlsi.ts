import type { MakerProject } from './types'

export const VLSI_PROJECTS: Record<string, MakerProject> = {
  'alu': {
    title: 'ALU with a testbench that checks itself',
    roadmap: 'vlsi-engineer', level: 'Beginner', hours: 12,
    summary: 'Design the calculating part of a processor, and let the testbench find the mistakes for you.',
    must: [
      'Eight operations: add, subtract, AND, OR, XOR, signed “less than”, shift left and shift right by 1.',
      'Four flags: zero, negative, carry and signed overflow.',
      'The width is a parameter, so the same code gives a 4-bit or a 32-bit ALU.',
      'Only combinational logic. No latch may appear.',
      'The testbench tries every possible input at 4 bits and says PASS or FAIL by itself.',
    ],
    parts: [
      ['A computer', 'Icarus Verilog and GTKWave are free. You can also start in the browser.'],
      ['Optional: a small FPGA board', 'To try it with switches and LEDs.'],
    ],
    tools: ['hdlbits', 'verilogVideos'],
    tables: [
      {
        name: 'Operations', columns: ['op', 'Result', 'Carry flag'],
        rows: [
          ['0', 'a + b', '1 when the sum does not fit'],
          ['1', 'a − b', '1 when no borrow was needed, so a ≥ b (unsigned)'],
          ['2, 3, 4', 'a AND b, a OR b, a XOR b', '0'],
          ['5', '1 when a < b, both signed', '0'],
          ['6, 7', 'a shifted left or right by 1', 'The bit that was pushed out'],
        ],
      },
      {
        name: 'Carry or overflow?', columns: ['4-bit example', 'Unsigned', 'Signed'],
        rows: [
          ['7 + 1 = 1000', '8: correct, carry 0', '−8: wrong, overflow 1'],
          ['15 + 1 = 0000', '0: wrong, carry 1', '−1 + 1 = 0: correct, overflow 0'],
        ],
      },
    ],
    steps: [
      'Write the table above for yourself, with one worked example for each operation.',
      'Write only add and subtract, and look at the waves in GTKWave.',
      'Write the testbench now, not at the end. It calculates the right answer in a different way from your design.',
      'Add the other operations one by one. Run the testbench after each one.',
      'Put a mistake into your design on purpose. The testbench must find it.',
      'Synthesise it and read the report: no latches, and how many cells?',
      'Run the test sheet below.',
    ],
    tests: [
      ['Run the testbench with 4 bits', 'PASS: 2048 tests, 0 errors.'],
      ['Run it with 6 bits', 'PASS: 32768 tests, 0 errors.'],
      ['Change ~b to b in your subtraction', 'The testbench says FAIL.'],
      ['Remove the line y = 0 at the top', 'It still passes, because each operation sets y. Now remove one operation too: synthesis warns about a latch.'],
      ['Read the synthesis report', 'No latch, no warning about widths.'],
    ],
    code: [
      {
        name: 'alu.v', about: 'The design',
        source: String.raw`module alu #(parameter W = 8) (
    input  wire [W-1:0] a,
    input  wire [W-1:0] b,
    input  wire [2:0]   op,
    output reg  [W-1:0] y,
    output reg          carry,
    output reg          overflow,
    output wire         zero,
    output wire         negative
);
    localparam ADD = 0, SUB = 1, AND = 2, OR = 3, XOR = 4, LESS = 5, LEFT = 6, RIGHT = 7;

    // One adder for add, subtract and compare: a - b = a + ~b + 1
    wire         minus = (op == SUB) || (op == LESS);
    wire [W-1:0] b2    = minus ? ~b : b;
    wire [W:0]   sum   = {1'b0, a} + {1'b0, b2} + minus;
    wire         over  = (a[W-1] == b2[W-1]) && (sum[W-1] != a[W-1]);

    always @* begin
        y        = 0;               // values for every path, so no latch appears
        carry    = 0;
        overflow = 0;
        case (op)
            ADD, SUB: begin
                y        = sum[W-1:0];
                carry    = sum[W];
                overflow = over;
            end
            AND:  y = a & b;
            OR:   y = a | b;
            XOR:  y = a ^ b;
            LESS: y = sum[W-1] ^ over;   // the sign of a - b, corrected when it overflowed
            LEFT: begin
                y     = a << 1;
                carry = a[W-1];
            end
            RIGHT: begin
                y     = a >> 1;
                carry = a[0];
            end
        endcase
    end

    assign zero     = (y == 0);
    assign negative = y[W-1];
endmodule`,
      },
      {
        name: 'alu_tb.v', about: 'The testbench. Run: iverilog -o alu alu.v alu_tb.v && vvp alu',
        source: String.raw`module alu_tb;
    parameter W = 4;

    reg  [W-1:0] a, b;
    reg  [2:0]   op;
    wire [W-1:0] y;
    wire         carry, overflow, zero, negative;

    alu #(.W(W)) dut (.a(a), .b(b), .op(op), .y(y), .carry(carry),
                      .overflow(overflow), .zero(zero), .negative(negative));

    integer i, j, k, sa, sb, exact, want, tests, errors;
    reg     want_carry, want_overflow;

    initial begin
        tests  = 0;
        errors = 0;
        for (k = 0; k < 8; k = k + 1)
            for (i = 0; i < (1 << W); i = i + 1)
                for (j = 0; j < (1 << W); j = j + 1) begin
                    op = k;
                    a  = i;
                    b  = j;
                    #1;
                    // The right answer, worked out with whole numbers and not with bits
                    sa = (i >= (1 << (W-1))) ? i - (1 << W) : i;
                    sb = (j >= (1 << (W-1))) ? j - (1 << W) : j;
                    want_carry    = 0;
                    want_overflow = 0;
                    exact         = 0;
                    case (k)
                        0: begin want = i + j; want_carry = (want >= (1 << W)); exact = sa + sb; end
                        1: begin want = i - j; want_carry = (i >= j);           exact = sa - sb; end
                        2: want = i & j;
                        3: want = i | j;
                        4: want = i ^ j;
                        5: want = (sa < sb) ? 1 : 0;
                        6: begin want = i * 2; want_carry = (want >= (1 << W)); end
                        7: begin want = i / 2; want_carry = i % 2; end
                    endcase
                    if (exact > (1 << (W-1)) - 1 || exact < -(1 << (W-1))) want_overflow = 1;

                    tests = tests + 1;
                    if (y !== want[W-1:0] || carry !== want_carry || overflow !== want_overflow
                        || zero !== (want[W-1:0] == 0) || negative !== want[W-1]) begin
                        errors = errors + 1;
                        if (errors <= 10)
                            $display("op %0d: %0d, %0d gives %b, expected %b", k, i, j, y, want[W-1:0]);
                    end
                end
        if (errors == 0) $display("PASS: %0d tests, 0 errors", tests);
        else             $display("FAIL: %0d tests, %0d errors", tests, errors);
        $finish;
    end
endmodule`,
      },
    ],
    checked: 'We ran the testbench with our own small Verilog simulator. The open-source tool Yosys synthesised the design without a warning or latch, and proved at 8 bits that it is right for every input. We have not run it on an FPGA.',
    mistakes: [
      'Writing {carry, y} = a + ~b + 1. The inverted b is made wider first, so its extra top bit is also 1 and the carry is wrong. Add the extra 0 yourself.',
      'Copying the formula of the design into the testbench. Both then have the same mistake, and the test passes.',
      'Mixing up carry and overflow. Carry is for unsigned numbers, overflow for signed ones.',
    ],
    extra: 'Write the same testbench with cocotb in Python, or add functional coverage in SystemVerilog.',
    resume: 'Designed a parameterised ALU in Verilog with a self-checking testbench that covers every input at 4 bits. Synthesised without latches and verified with a 5-point test sheet.',
    qa: [
      ['How do you detect signed overflow?', 'When both inputs of the adder have the same sign, but the result has the other sign. For a subtraction, look at the sign of the inverted b.'],
      ['Why can a latch appear in combinational code?', 'If a path through the always block does not give a value to an output, the hardware must remember the old one. Default values at the top prevent this.'],
      ['Why does your testbench calculate the answer differently?', 'Testing a design against a copy of itself proves nothing. I used whole numbers as an independent model.'],
    ],
    topics: ['digital-logic', 'verilog', 'rtl-design'],
  },

  'uart-core': {
    title: 'UART transmitter and receiver',
    roadmap: 'vlsi-engineer', level: 'Intermediate', hours: 20,
    summary: 'Send and receive bytes over one wire, even when the two clocks are not quite equal.',
    must: [
      'Send 8 data bits with 1 start bit and 1 stop bit, lowest bit first.',
      'The speed is a parameter, for example 115200 baud from a 50 MHz clock.',
      'Receive correctly when the other side is up to 3% faster or slower.',
      'Ignore a short disturbance on the line.',
      'Report an error when the stop bit is missing, and never give out that byte as good.',
    ],
    parts: [
      ['A computer with Icarus Verilog', ''],
      ['Optional: an FPGA board with a USB serial port', 'Then you can type on your computer and see the letter come back.'],
    ],
    tools: ['hdlbits', 'verilogVideos'],
    tables: [
      {
        name: 'The numbers', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Clocks for one bit', '50 000 000 ÷ 115 200', '434'],
          ['Real speed', '50 000 000 ÷ 434', '115 207 baud, 0.006% off'],
          ['Time for one byte', '10 bits ÷ 115 200', '86.8 µs'],
          ['Allowed difference', 'Half a bit after 9.5 bits', '5% in theory. Plan for much less'],
        ],
      },
      {
        name: 'States of the receiver', columns: ['State', 'What it does', 'Goes on when'],
        rows: [
          ['Idle', 'Waits for the line to fall from 1 to 0', 'The line is 0'],
          ['Start', 'Waits half a bit and looks again', 'Still 0. If it is 1, it was only a disturbance'],
          ['Data', 'Reads one bit in the middle, 8 times', '8 bits are in'],
          ['Stop', 'Reads one more bit', '1 = byte is good, 0 = error'],
        ],
      },
    ],
    steps: [
      'Draw the wave of the letter A (0x41) on paper, with all 10 bits.',
      'Write the transmitter. Compare its wave with your drawing.',
      'Write the receiver. Read each bit in the middle, not at its start.',
      'Put two flip-flops on the rx input. It comes from another clock, so it can change at any moment.',
      'Connect both and send all 256 bytes.',
      'Let the testbench drive the line itself: too fast, too slow, a disturbance, and a missing stop bit.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Send all 256 bytes from transmitter to receiver', 'All come back equal and in order.'],
      ['Send bytes 3% too fast and 3% too slow', 'All are received correctly.'],
      ['Pull the line to 0 for a quarter of a bit', 'Nothing is received, no error.'],
      ['Send a byte with a missing stop bit', 'error is 1 for one clock, and valid stays 0.'],
      ['Send a good byte after that', 'It is received correctly.'],
      ['Send bytes with no pause between them', 'None is lost.'],
    ],
    code: [
      {
        name: 'uart_tx.v', about: 'The transmitter',
        source: String.raw`module uart_tx #(parameter CLKS_PER_BIT = 434) (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       start,      // 1 for one clock while busy is 0
    input  wire [7:0] data,
    output reg        tx,
    output wire       busy
);
    reg [15:0] count;             // clocks since this bit began
    reg [3:0]  bits_left;
    reg [8:0]  shift;             // stop bit, then data

    assign busy = (bits_left != 0);

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            tx        <= 1'b1;    // a quiet line is 1
            count     <= 0;
            bits_left <= 0;
            shift     <= 0;
        end else if (!busy) begin
            if (start) begin
                tx        <= 1'b0;                 // start bit
                shift     <= {1'b1, data};
                bits_left <= 10;
                count     <= 0;
            end
        end else if (count == CLKS_PER_BIT - 1) begin
            tx        <= shift[0];                 // lowest bit first
            shift     <= {1'b1, shift[8:1]};
            bits_left <= bits_left - 1;
            count     <= 0;
        end else begin
            count <= count + 1;
        end
    end
endmodule`,
      },
      {
        name: 'uart_rx.v', about: 'The receiver',
        source: String.raw`module uart_rx #(parameter CLKS_PER_BIT = 434) (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       rx,
    output reg  [7:0] data,
    output reg        valid,      // 1 for one clock: data is good
    output reg        error       // 1 for one clock: the stop bit was missing
);
    reg [1:0]  sync;              // two flip-flops, because rx does not follow our clock
    reg [15:0] count;             // clocks until the next look
    reg [3:0]  bit_no;            // 0 = start, 1 to 8 = data, 9 = stop
    reg [7:0]  shift;
    reg        receiving;
    reg        ready;             // the line was 1 since the last byte

    wire line = sync[1];

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            sync      <= 2'b11;
            count     <= 0;
            bit_no    <= 0;
            shift     <= 0;
            receiving <= 1'b0;
            ready     <= 1'b0;
            data      <= 0;
            valid     <= 1'b0;
            error     <= 1'b0;
        end else begin
            sync  <= {sync[0], rx};
            valid <= 1'b0;
            error <= 1'b0;

            if (!receiving) begin
                if (line) begin
                    ready <= 1'b1;
                end else if (ready) begin          // a start bit may begin here
                    receiving <= 1'b1;
                    ready     <= 1'b0;
                    bit_no    <= 0;
                    count     <= CLKS_PER_BIT / 2; // go to the middle of the bit
                end
            end else if (count != 0) begin
                count <= count - 1;
            end else begin                         // the middle of a bit
                count  <= CLKS_PER_BIT - 1;
                bit_no <= bit_no + 1;
                if (bit_no == 0) begin
                    if (line) receiving <= 1'b0;   // only a disturbance
                end else if (bit_no <= 8) begin
                    shift <= {line, shift[7:1]};
                end else begin
                    receiving <= 1'b0;
                    if (line) begin
                        data  <= shift;
                        valid <= 1'b1;
                    end else begin
                        error <= 1'b1;
                    end
                end
            end
        end
    end
endmodule`,
      },
      {
        name: 'uart_tb.v', about: 'The testbench. Run: iverilog -o uart uart_tx.v uart_rx.v uart_tb.v && vvp uart',
        source: String.raw`module uart_tb;
    localparam BIT = 32;                  // clocks for one bit, small to keep the test short
    localparam BIT_TIME = BIT * 100;      // one clock is 100 time units

    reg        clk, rst_n, start, by_hand, hand_line;
    reg  [7:0] to_send;
    wire       tx, busy, valid, error;
    wire [7:0] data;
    wire       line = by_hand ? hand_line : tx;

    uart_tx #(.CLKS_PER_BIT(BIT)) transmitter (.clk(clk), .rst_n(rst_n), .start(start), .data(to_send), .tx(tx), .busy(busy));
    uart_rx #(.CLKS_PER_BIT(BIT)) receiver (.clk(clk), .rst_n(rst_n), .rx(line), .data(data), .valid(valid), .error(error));

    integer i, k, received, errors_seen, failures;
    reg [7:0] last;

    initial clk = 0;
    always #50 clk = ~clk;

    always @(posedge clk) begin           // counts what the receiver says
        if (valid) begin
            received = received + 1;
            last     = data;
        end
        if (error) errors_seen = errors_seen + 1;
    end

    task check;
        input integer want_received;
        input integer want_errors;
        input [7:0]   want_last;
        begin
            if (received !== want_received || errors_seen !== want_errors || last !== want_last) begin
                failures = failures + 1;
                $display("at %0t: %0d bytes, %0d errors, last %h. Expected %0d, %0d, %h",
                         $time, received, errors_seen, last, want_received, want_errors, want_last);
            end
        end
    endtask

    task drive_byte;                      // drives the line itself, at any speed
        input [7:0]   value;
        input integer bit_time;
        input         stop;
        begin
            hand_line = 0;
            #(bit_time);
            for (k = 0; k < 8; k = k + 1) begin
                hand_line = value[k];
                #(bit_time);
            end
            hand_line = stop;
            #(bit_time);
            hand_line = 1;
        end
    endtask

    initial begin
        failures = 0; received = 0; errors_seen = 0; last = 0;
        start = 0; to_send = 0; by_hand = 0; hand_line = 1;
        rst_n = 0;
        #1000 rst_n = 1;
        #1000;

        // 1. All 256 bytes, with no pause between them
        for (i = 0; i < 256; i = i + 1) begin
            while (busy) @(negedge clk);
            @(negedge clk);
            to_send = i;
            start   = 1;
            @(negedge clk);
            start = 0;
            #(BIT_TIME * 10 - 200);
            check(i + 1, 0, i);
        end

        // 2. The other side is 3% too slow, then 3% too fast
        #(BIT_TIME);
        by_hand  = 1;
        received = 0;
        for (i = 0; i < 64; i = i + 1) begin
            drive_byte(i * 37, BIT_TIME + BIT_TIME * 3 / 100, 1);
            check(2 * i + 1, 0, i * 37);
            drive_byte(i * 59, BIT_TIME - BIT_TIME * 3 / 100, 1);
            check(2 * i + 2, 0, i * 59);
        end

        // 3. A short disturbance is ignored
        #(BIT_TIME);
        received = 0; last = 8'h11;
        hand_line = 0;
        #(BIT_TIME / 4) hand_line = 1;
        #(BIT_TIME * 12) check(0, 0, 8'h11);

        // 4. A missing stop bit is an error, and the next byte is fine
        drive_byte(8'hA5, BIT_TIME, 0);
        #(BIT_TIME) check(0, 1, 8'h11);
        drive_byte(8'h3C, BIT_TIME, 1);
        #(BIT_TIME) check(1, 1, 8'h3C);

        if (failures == 0) $display("PASS");
        else               $display("FAIL: %0d", failures);
        $finish;
    end
endmodule`,
      },
    ],
    checked: 'We ran the testbench with our own small Verilog simulator, and Yosys synthesised both designs without a warning or latch. We have not run them on an FPGA.',
    mistakes: [
      'Reading each bit at its start. The smallest speed difference then gives the wrong bit. Read in the middle.',
      'Using rx directly in the state machine. It can change exactly at the clock edge, and different flip-flops then see different values.',
      'Testing only transmitter against receiver. If both send the highest bit first, the test still passes. Check against the drawn wave too.',
    ],
    extra: 'Add a parity bit, or connect a FIFO, so that the processor may read later.',
    resume: 'Designed a UART transmitter and receiver in Verilog with input synchroniser and framing-error detection. Verified all 256 bytes and ±3% baud error with a self-checking testbench and a 6-point test sheet.',
    qa: [
      ['Why two flip-flops on the input?', 'The input can change exactly when the clock samples it, and the first flip-flop may then stay undecided for a moment. This is metastability. The second one gives it a whole clock to settle.'],
      ['How much may the two clocks differ?', 'The receiver starts new at each start bit, and the last look comes after 9.5 bits. The error must stay below half a bit until then, so about 5% in theory. In practice one plans for 2 to 3% in total.'],
      ['Why is the quiet line 1?', 'So that a start bit, which is 0, can always be seen. A broken wire or a missing device also becomes visible as a line that stays at 0.'],
    ],
    topics: ['verilog', 'rtl-design', 'fpga-basics', 'functional-verification'],
  },

  'async-fifo': {
    title: 'FIFO between two clocks',
    roadmap: 'vlsi-engineer', level: 'Advanced', hours: 30,
    summary: 'Move data safely from one clock to another. This is one of the most asked VLSI interview designs.',
    must: [
      'Write with one clock and read with another. The two have no fixed relation.',
      'No word is lost, doubled or out of order.',
      'full stops the writer, and empty stops the reader, in time every time.',
      'Only one bit of each pointer may change at a time when it crosses to the other clock.',
      'Width and depth are parameters. The depth is a power of two.',
    ],
    parts: [
      ['A computer with Icarus Verilog', ''],
      ['Yosys, or the free version of an FPGA tool', 'For synthesis and timing.'],
    ],
    tools: ['hdlbits', 'chipFlowVideos'],
    tables: [
      {
        name: 'Gray code', columns: ['Number', 'Binary', 'Gray', 'Bits that change'],
        rows: [
          ['3', '0011', '0010', ''],
          ['4', '0100', '0110', 'Binary: 3 bits. Gray: 1 bit'],
          ['7', '0111', '0100', ''],
          ['8', '1000', '1100', 'Binary: 4 bits. Gray: 1 bit'],
        ],
        note: 'gray = (binary >> 1) ^ binary. If the other clock looks in the middle of a change, it sees the old or the new number, and never a wrong one.',
      },
      {
        name: 'How deep must it be?', columns: ['Value', 'Example'],
        rows: [
          ['The writer sends', '80 words in a row, 1 for each clock at 100 MHz: 800 ns'],
          ['The reader takes in that time', '800 ns at 60 MHz: 48 words'],
          ['Must be stored', '80 − 48 = 32 words, plus a few for the synchronisers. Choose 64'],
        ],
      },
    ],
    steps: [
      'Build a FIFO with one clock first. Understand full and empty there.',
      'Write the binary-to-Gray formula, and check numbers 0 to 31 on paper or in a small test.',
      'Draw the two clock areas. Mark every wire that crosses. Only the two Gray pointers may cross.',
      'Write the design. The pointers have one bit more than the address, to tell full from empty.',
      'Write a testbench with two clocks that do not fit together, random pauses, and a list of what was sent.',
      'Swap the speeds: a fast writer and slow reader, then the other way round.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Write without reading, depth 16', 'Exactly 16 words go in, then full is 1.'],
      ['Then read without writing', 'The same 16 words come out in order, then empty is 1.'],
      ['3000 words with random pauses, writer faster', 'All arrive, in order.'],
      ['The same, with the reader faster', 'All arrive, in order.'],
      ['Write while full and read while empty', 'Nothing is damaged.'],
      ['Synthesise it', 'No latches. Give the tool a constraint for the crossing pointers, so that it does not check them as normal paths.'],
    ],
    code: [
      {
        name: 'async_fifo.v', about: 'The design. Names with _w2 or _r2 have passed two flip-flops',
        source: String.raw`module async_fifo #(parameter WIDTH = 8, parameter ADDR = 4) (   // 2**ADDR words, ADDR at least 2
    input  wire             wclk,
    input  wire             wrst_n,
    input  wire             write,
    input  wire [WIDTH-1:0] wdata,
    output reg              full,

    input  wire             rclk,
    input  wire             rrst_n,
    input  wire             read,
    output wire [WIDTH-1:0] rdata,    // already valid while empty is 0
    output reg              empty
);
    reg [WIDTH-1:0] memory [0:(1 << ADDR) - 1];

    // One bit more than the address: equal means empty, one whole round apart means full.
    reg [ADDR:0] wbin, wgray, rbin, rgray;
    reg [ADDR:0] rgray_w1, rgray_w2;  // read pointer, brought to the write clock
    reg [ADDR:0] wgray_r1, wgray_r2;  // write pointer, brought to the read clock

    // Write side
    wire            push       = write && !full;
    wire [ADDR:0]   wbin_next  = wbin + push;
    wire [ADDR:0]   wgray_next = (wbin_next >> 1) ^ wbin_next;

    always @(posedge wclk)
        if (push) memory[wbin[ADDR-1:0]] <= wdata;

    always @(posedge wclk or negedge wrst_n) begin
        if (!wrst_n) begin
            wbin     <= 0;
            wgray    <= 0;
            rgray_w1 <= 0;
            rgray_w2 <= 0;
            full     <= 1'b0;
        end else begin
            wbin     <= wbin_next;
            wgray    <= wgray_next;
            rgray_w1 <= rgray;
            rgray_w2 <= rgray_w1;
            // One round apart, in Gray code: the two top bits differ, all others are equal.
            full     <= (wgray_next == {~rgray_w2[ADDR:ADDR-1], rgray_w2[ADDR-2:0]});
        end
    end

    // Read side
    wire            pop        = read && !empty;
    wire [ADDR:0]   rbin_next  = rbin + pop;
    wire [ADDR:0]   rgray_next = (rbin_next >> 1) ^ rbin_next;

    assign rdata = memory[rbin[ADDR-1:0]];

    always @(posedge rclk or negedge rrst_n) begin
        if (!rrst_n) begin
            rbin     <= 0;
            rgray    <= 0;
            wgray_r1 <= 0;
            wgray_r2 <= 0;
            empty    <= 1'b1;
        end else begin
            rbin     <= rbin_next;
            rgray    <= rgray_next;
            wgray_r1 <= wgray;
            wgray_r2 <= wgray_r1;
            empty    <= (rgray_next == wgray_r2);
        end
    end
endmodule`,
      },
      {
        name: 'fifo_tb.v', about: 'The testbench. Run: iverilog -o fifo async_fifo.v fifo_tb.v && vvp fifo',
        source: String.raw`module fifo_tb;
    parameter WHALF = 5, RHALF = 8;       // half a clock. Swap them to make the reader faster
    localparam WORDS = 3000;

    reg        wclk, rclk, rst_n, write, read;
    reg  [7:0] wdata;
    wire [7:0] rdata;
    wire       full, empty;

    async_fifo #(.WIDTH(8), .ADDR(4)) dut (
        .wclk(wclk), .wrst_n(rst_n), .write(write), .wdata(wdata), .full(full),
        .rclk(rclk), .rrst_n(rst_n), .read(read), .rdata(rdata), .empty(empty));

    reg [7:0] sent [0:8191];              // everything that really went in
    integer   in, out, failures, saw_full, saw_empty;

    initial wclk = 0;
    always #(WHALF) wclk = ~wclk;
    initial rclk = 0;
    always #(RHALF) rclk = ~rclk;

    always @(posedge wclk) begin
        if (rst_n && write && full) saw_full = saw_full + 1;
        if (rst_n && write && !full) begin
            sent[in] = wdata;
            in       = in + 1;
        end
    end
    always @(posedge rclk) begin
        if (rst_n && read && empty) saw_empty = saw_empty + 1;
        if (rst_n && read && !empty) begin
            if (out >= in || rdata !== sent[out]) begin
                failures = failures + 1;
                if (failures <= 10) $display("word %0d: %h, expected %h", out, rdata, sent[out]);
            end
            out = out + 1;
        end
    end

    // Inputs change at the falling edge, so they are steady when the clock rises.
    reg write_on, read_on, random_pauses;
    always @(negedge wclk) begin
        write = write_on && (!random_pauses || $random % 4 != 0);
        wdata = $random;
    end
    always @(negedge rclk) read = read_on && (!random_pauses || $random % 3 != 0);

    initial begin
        in = 0; out = 0; failures = 0; saw_full = 0; saw_empty = 0;
        write = 0; read = 0; write_on = 0; read_on = 0; random_pauses = 0;
        rst_n = 0;
        #100 rst_n = 1;
        #100;

        write_on = 1;                     // fill it, and keep trying
        #500;
        if (in !== 16 || !full) begin failures = failures + 1; $display("full: %0d words went in", in); end
        write_on = 0;
        #100 read_on = 1;                 // empty it, and keep trying
        #500;
        if (out !== 16 || !empty) begin failures = failures + 1; $display("empty: %0d words came out", out); end

        random_pauses = 1;                // both sides at once
        write_on      = 1;
        while (in < WORDS) @(negedge wclk);
        write_on = 0;
        #2000;
        if (out !== in || !empty) begin failures = failures + 1; $display("%0d in, %0d out", in, out); end

        if (failures == 0 && saw_full > 0 && saw_empty > 0) $display("PASS: %0d words", out);
        else $display("FAIL: %0d failures, full seen %0d times, empty %0d times", failures, saw_full, saw_empty);
        $finish;
    end
endmodule`,
      },
    ],
    checked: 'We ran the testbench with our own small Verilog simulator at three clock ratios, and Yosys synthesised the design without a warning or latch. We have not run it on an FPGA. Simulation cannot show metastability. That is why the drawing with the two clock areas matters as much as the test.',
    mistakes: [
      'Sending the binary pointer to the other clock. When 0111 changes to 1000, the other side can see any number.',
      'Making the Gray code with logic after the last flip-flop. The pointer must come straight from a flip-flop, or it can shortly show wrong values.',
      'Resetting only one side while the other one works. The pointers then no longer fit together.',
    ],
    extra: 'Add “almost full” and “almost empty” outputs, and write assertions in SystemVerilog for: never push when full, never pop when empty.',
    resume: 'Designed an asynchronous FIFO in Verilog with Gray-code pointers and two-stage synchronisers. Verified 3000 words with random stalls at two clock ratios, using a 6-point test sheet.',
    qa: [
      ['Why Gray code?', 'Only one bit changes from one number to the next. If the other clock samples during the change, it sees the old or the new value. Both are safe. With binary, several bits change and any mix can appear.'],
      ['Is it a problem that the pointers arrive late?', 'No. The writer sees free space a little too late, and the reader sees new data a little too late. So full and empty may stay on slightly too long, but the FIFO never overflows or reads nonsense.'],
      ['How do you choose the depth?', 'From the longest burst: the words written in that time minus the words read in the same time, plus a few for the synchronisers. With Gray pointers I round up to a power of two.'],
    ],
    topics: ['verilog', 'rtl-design', 'clock-domain-crossing', 'functional-verification'],
  },
}
