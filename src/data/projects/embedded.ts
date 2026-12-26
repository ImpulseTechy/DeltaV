import type { MakerProject } from './types'

export const EMBEDDED_PROJECTS: Record<string, MakerProject> = {
  'button-light': {
    title: 'One-button light, without delay()',
    roadmap: 'embedded-systems-engineer', level: 'Beginner', hours: 8,
    summary: 'Short press, long press and blinking from one button, with code that never waits.',
    must: [
      'A short press switches the light on or off.',
      'Holding the button for 1 second makes the light blink, 2 times a second. A short press then switches it off.',
      'One press counts as one press, even though the contacts bounce.',
      'The program never waits. No HAL_Delay() anywhere, so more jobs can be added later.',
    ],
    parts: [
      ['STM32 Nucleo-64 board, such as NUCLEO-F401RE or F446RE', 'It has a button, an LED and a debugger on it. Nothing else is needed.'],
      ['USB cable', 'Check that it carries data, not only power.'],
    ],
    tools: ['cubeIde', 'wokwi'],
    tables: [
      {
        name: 'Pins on the board', columns: ['Signal', 'Pin', 'Setting', 'Meaning'],
        rows: [
          ['Blue button', 'PC13', 'Input, no pull', '0 = pressed'],
          ['Green LED (LD2)', 'PA5', 'Output, push-pull', '1 = on'],
        ],
      },
    ],
    steps: [
      'Make a CubeIDE project for your board and accept the default pins. CubeMX then names them B1 and LD2.',
      'Make the LED follow the button. This proves the board, cable and pins.',
      'Draw the states OFF, ON and BLINK as circles, with an arrow for each press.',
      'Write light.c. It knows nothing about pins: it takes the button and the time, and gives back the LED.',
      'Call it from the main loop with HAL_GetTick() as the time.',
      'Set a breakpoint where the mode changes, and watch one press in the debugger.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Press and release the button', 'The LED comes on and stays on.'],
      ['Press and release again', 'The LED goes off.'],
      ['Press quickly 20 times', 'The LED changes exactly 20 times, so it ends as it started.'],
      ['Hold for more than 1 second', 'Blinking starts while you still hold the button. Releasing it changes nothing.'],
      ['Press and release while it blinks', 'The LED goes off.'],
      ['Set DEBOUNCE_MS to 0 and repeat the 20 presses', 'You may now see wrong counts. That is contact bounce. Put 20 back.'],
    ],
    code: [
      {
        name: 'light.c', about: 'All the thinking, with no hardware in it',
        source: String.raw`#include <stdbool.h>
#include <stdint.h>

enum { DEBOUNCE_MS = 20, HOLD_MS = 1000, BLINK_MS = 250 };

typedef enum { LIGHT_OFF, LIGHT_ON, LIGHT_BLINK } Mode;

static Mode mode = LIGHT_OFF;
static bool raw, pressed, held;
static uint32_t raw_since, press_since, blink_since;

/* Call this all the time. now is in milliseconds. Returns true when the LED must be on. */
bool light_update(bool button, uint32_t now)
{
    if (button != raw) {                /* the contact moved: start timing again */
        raw = button;
        raw_since = now;
    }
    if (raw != pressed && now - raw_since >= DEBOUNCE_MS) {
        pressed = raw;                  /* steady for 20 ms, so believe it */
        if (pressed) {
            press_since = now;
            held = false;
        } else if (!held) {             /* a short press ends here */
            mode = (mode == LIGHT_OFF) ? LIGHT_ON : LIGHT_OFF;
        }
    }
    if (pressed && !held && now - press_since >= HOLD_MS) {
        held = true;
        mode = LIGHT_BLINK;
        blink_since = now;
    }
    if (mode == LIGHT_BLINK) {
        return ((now - blink_since) / BLINK_MS) % 2 == 0;
    }
    return mode == LIGHT_ON;
}`,
      },
      {
        name: 'main.c, inside while (1)', about: 'The only part that touches pins',
        source: String.raw`bool button = HAL_GPIO_ReadPin(B1_GPIO_Port, B1_Pin) == GPIO_PIN_RESET;
bool led = light_update(button, HAL_GetTick());
HAL_GPIO_WritePin(LD2_GPIO_Port, LD2_Pin, led ? GPIO_PIN_SET : GPIO_PIN_RESET);`,
      },
    ],
    checked: 'We ran light.c on a computer against this test sheet, with a bouncing button and with the clock rolling over after 49.7 days. It compiles without warnings with ST’s compiler. We have not run it on a board, so your own test sheet is the real proof.',
    mistakes: [
      'Writing now >= start + 1000. It breaks when the millisecond counter rolls over. now - start >= 1000 always works with uint32_t.',
      'Debouncing with HAL_Delay(20). The whole program stands still while it waits.',
      'Acting on “the button is down” instead of “the button has just been released”. The light then flickers while you hold it.',
    ],
    extra: 'Add a double press. You now have to wait a short time before you call something a single press, so measure how slow that feels.',
    resume: 'Wrote non-blocking C firmware for an STM32: button debouncing and a state machine, separated from the hardware. Verified with a 6-point test sheet.',
    qa: [
      ['What is contact bounce?', 'The metal contacts of a button touch and part several times before they settle, usually within a few milliseconds. The software must wait until the level is steady, or it counts one press as many.'],
      ['Why did you not use HAL_Delay()?', 'It blocks. During the delay the processor cannot read a button or a serial port. Comparing times lets many jobs share one loop.'],
      ['Why is light.c separate from main.c?', 'It has no hardware in it, so I can test it on a computer and move it to another chip without changes.'],
    ],
    topics: ['embedded-c', 'gpio', 'timers', 'debugging'],
  },

  'serial-logger': {
    title: 'Temperature logger with a command line',
    roadmap: 'embedded-systems-engineer', level: 'Intermediate', hours: 14,
    summary: 'Read a sensor, send its values to a computer, and obey typed commands without losing a letter.',
    must: [
      'Type read: the board answers with the temperature.',
      'Type rate 500: it sends time and temperature every 500 ms as text that a spreadsheet can open. Type stop: it stops.',
      'A wrong command gets a clear error message, and nothing changes.',
      'No letter is lost, even while the board is sending.',
      'A line that is too long must not damage the memory.',
    ],
    parts: [
      ['STM32 Nucleo-64 board', 'Its USB cable also carries the serial port.'],
      ['LM35 temperature sensor', '10 mV for each °C. It needs 4 V or more, so feed it from the 5V pin.'],
      ['Breadboard and 3 jumper wires', ''],
    ],
    tools: ['cubeIde', 'stm32Uart', 'stm32Adc'],
    tables: [
      {
        name: 'Wiring', columns: ['From', 'To', 'Why'],
        rows: [
          ['LM35 supply pin', 'Nucleo 5V', 'The sensor works from 4 V to 30 V'],
          ['LM35 output', 'PA0 (marked A0)', 'ADC input. At 100 °C it is only 1 V, so it is safe for a 3.3 V pin'],
          ['LM35 ground', 'Nucleo GND', 'Common ground'],
          ['PA2 and PA3', 'Already on the board', 'USART2 to the USB port, 115200 baud'],
        ],
        note: 'Look at your sensor’s datasheet for its pin order before you switch on. A reversed LM35 gets very hot.',
      },
      {
        name: 'The numbers', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Smallest ADC step', '3300 mV ÷ 4095', '0.81 mV, or 0.08 °C'],
          ['Time for one letter', '10 bits ÷ 115200 baud', '87 µs'],
          ['Buffer of 64 letters', '64 × 87 µs', 'The main loop may be busy for up to 5.5 ms'],
        ],
      },
    ],
    steps: [
      'Send “hello” from USART2 and see it in a serial terminal at 115200 baud.',
      'Receive one letter by interrupt and put it in the ring buffer. Send it back to test.',
      'Collect letters into a line. Test it with a line of 100 letters.',
      'Add the commands one by one, each with its error message.',
      'Read the ADC 16 times and use the average.',
      'Add the timed sending. Copy 5 minutes of data into a spreadsheet and draw a graph.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Type read', 'The answer is the room temperature, close to a thermometer beside the sensor.'],
      ['Type rate 500', 'Two lines come each second, such as 12500,27.4.'],
      ['Type rate 50, rate abc and rate', 'Each gets an error message, and the old rate goes on.'],
      ['Paste a line of 100 letters', '“error: line too long”, and the next command works.'],
      ['At rate 100, paste help ten times quickly', 'Ten answers come back. None is missing.'],
      ['Type stop', 'The data stops. read still works.'],
    ],
    code: [
      {
        name: 'console.c', about: 'Ring buffer, line reader and commands',
        source: String.raw`#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { RX_SIZE = 64, LINE_SIZE = 32 };  /* RX_SIZE must be a power of two */

static volatile uint8_t rx[RX_SIZE];
static volatile uint32_t head, tail;    /* the interrupt moves head, the main loop moves tail */
static char line[LINE_SIZE];
static uint32_t length;
static bool too_long;

uint32_t log_period;                    /* milliseconds, 0 = off */

/* Called by the UART interrupt: store one letter and leave. */
void console_rx(uint8_t letter)
{
    if (head - tail < RX_SIZE) {
        rx[head % RX_SIZE] = letter;
        head = head + 1;
    }
}

/* Collects letters. Returns true when a full line is ready. */
static bool line_ready(void)
{
    while (tail != head) {
        char c = (char)rx[tail % RX_SIZE];
        tail = tail + 1;
        if (c == '\r' || c == '\n') {
            if (length == 0 && !too_long) continue;   /* empty line, or the second half of \r\n */
            line[length] = '\0';
            length = 0;
            return true;
        }
        if (length < LINE_SIZE - 1) line[length++] = c;
        else too_long = true;
    }
    return false;
}

/* adc is 0 to 4095 at 3.3 V. The LM35 gives 10 mV per degree, so 1 mV is 0.1 degree. */
int32_t tenths_of_degree(uint32_t adc)
{
    return (int32_t)(adc * 3300u / 4095u);
}

/* Call this all the time. Writes an answer when a command came in, or an empty text. */
void console_task(uint32_t adc, char *answer, size_t size)
{
    answer[0] = '\0';
    if (!line_ready()) return;

    if (too_long) {
        too_long = false;
        snprintf(answer, size, "error: line too long\r\n");
    } else if (strcmp(line, "help") == 0) {
        snprintf(answer, size, "read | rate 100..60000 | stop | help\r\n");
    } else if (strcmp(line, "read") == 0) {
        int32_t t = tenths_of_degree(adc);
        snprintf(answer, size, "%ld.%ld C\r\n", (long)(t / 10), (long)(t % 10));
    } else if (strcmp(line, "stop") == 0) {
        log_period = 0;
        snprintf(answer, size, "ok\r\n");
    } else if (strncmp(line, "rate ", 5) == 0) {
        char *end;
        long ms = strtol(line + 5, &end, 10);
        if (end == line + 5 || *end != '\0' || ms < 100 || ms > 60000) {
            snprintf(answer, size, "error: rate must be 100 to 60000\r\n");
        } else {
            log_period = (uint32_t)ms;
            snprintf(answer, size, "ok\r\n");
        }
    } else {
        snprintf(answer, size, "error: unknown command, try help\r\n");
    }
}`,
      },
      {
        name: 'main.c, the interrupt part', about: 'Start it once with HAL_UART_Receive_IT(&huart2, &letter, 1)',
        source: String.raw`static uint8_t letter;

void HAL_UART_RxCpltCallback(UART_HandleTypeDef *huart)
{
    if (huart == &huart2) {
        console_rx(letter);
        HAL_UART_Receive_IT(&huart2, &letter, 1);   /* wait for the next one */
    }
}

void HAL_UART_ErrorCallback(UART_HandleTypeDef *huart)
{
    /* After noise or an overrun HAL can stop receiving. Start it again. */
    if (huart == &huart2) HAL_UART_Receive_IT(&huart2, &letter, 1);
}`,
      },
    ],
    checked: 'We ran console.c on a computer: every command, the wrong ones, a line of 100 letters and 10 pasted commands. It compiles without warnings with ST’s compiler. We have not run it on a board.',
    mistakes: [
      'Doing the work inside the interrupt. Printing there blocks the next letter. Store it and leave.',
      'Using a line buffer without checking its size. One long line then writes over other variables.',
      'Forgetting volatile on head and tail. The compiler may keep an old copy, and the main loop never sees a new letter.',
    ],
    extra: 'Replace the blocking send with DMA, and measure with a spare pin how much time the main loop gains.',
    resume: 'Built an STM32 temperature logger in C with an interrupt-driven UART, ring buffer and command line. Verified with a 6-point test sheet, including overlong and invalid input.',
    qa: [
      ['Why do you need a ring buffer?', 'Letters come at any moment, one every 87 µs at 115200 baud. The interrupt stores them, and the main loop reads them when it has time. Neither has to wait for the other.'],
      ['What does volatile do, and what does it not do?', 'It makes the compiler read the variable from memory each time, because an interrupt can change it. It does not make longer operations safe from being interrupted. Here each index has only one writer.'],
      ['What happens when the buffer is full?', 'New letters are dropped and old ones stay. I chose the size from the baud rate and the longest time my main loop is busy.'],
    ],
    topics: ['c-programming', 'interrupts', 'adc-pwm', 'uart', 'debugging'],
  },

  'rtos-node': {
    title: 'FreeRTOS sensor node with a watchdog',
    roadmap: 'embedded-systems-engineer', level: 'Advanced', hours: 24,
    summary: 'Three tasks share one chip, talk through a queue, and restart by themselves if one gets stuck.',
    must: [
      'Read a sensor exactly once a second, whatever the other tasks do.',
      'Send each value, with its time, to the computer.',
      'A button press is reported at once, not at the next second.',
      'If any task gets stuck, the board restarts by itself within about 10 seconds and says why it restarted.',
      'Know how much stack each task really uses.',
    ],
    parts: [
      ['STM32 Nucleo-64 board', 'The same board as before.'],
      ['LM35 sensor and wires', 'The same circuit as the temperature logger.'],
    ],
    tools: ['cubeIde', 'rtosVideos'],
    tables: [
      {
        name: 'Tasks', columns: ['Task', 'Priority', 'Wakes up when', 'Its one job'],
        rows: [
          ['sensor', '3 (highest)', 'Every 1000 ms', 'Read the ADC and put the value in the queue'],
          ['report', '2', 'Something is in the queue', 'The only task that uses the UART'],
          ['watch', '1 (lowest)', 'All tasks have checked in', 'Feed the watchdog'],
        ],
      },
      {
        name: 'Settings in CubeMX', columns: ['Setting', 'Value', 'Why'],
        rows: [
          ['HAL time base', 'A spare timer, not SysTick', 'FreeRTOS uses SysTick'],
          ['Button interrupt priority', '5 or a higher number', 'Only these may call FreeRTOS functions that end in FromISR'],
          ['IWDG prescaler and reload', '64 and 2500', '64 × 2500 ÷ 32000 Hz = 5 s. Its clock is not exact, so allow a wide margin'],
        ],
      },
    ],
    steps: [
      'Draw the tasks, the queue and the button interrupt on paper. Give each task one job.',
      'Create the sensor and report tasks with the queue between them. Leave the watchdog off.',
      'Add the button interrupt. It only puts a message in the queue.',
      'Print the free stack of each task with uxTaskGetStackHighWaterMark(). Leave a good reserve.',
      'Add the check-in bits and the watch task, then switch on the watchdog.',
      'Break it on purpose: put an endless loop in one task and see the board recover.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Let it run for 10 minutes', '600 lines, plus or minus 1. The time goes up by 1000 ms each line.'],
      ['Press the button 10 times', 'Each press is reported at once. The 1-second lines keep their time.'],
      ['Put for (;;) {} in the sensor task', 'The board restarts within about 10 seconds and prints “restarted by watchdog”.'],
      ['Put the same loop in the report task', 'It restarts too.'],
      ['Print the free stack after 10 minutes', 'Every task still has at least a quarter of its stack free.'],
      ['With the watchdog off, add one 20-second vTaskDelay() to the report task', 'The queue fills and the drop counter goes up. The sensor task keeps its 1-second rhythm.'],
    ],
    code: [
      {
        name: 'app.c', about: 'The three tasks. CubeMX makes hiwdg; send_text() and read_adc() come from your logger',
        source: String.raw`#include "main.h"
#include "FreeRTOS.h"
#include "event_groups.h"
#include "queue.h"
#include "task.h"
#include <stdio.h>

typedef enum { MSG_VALUE, MSG_BUTTON } Kind;
typedef struct { Kind kind; uint32_t time_ms; int32_t tenths; } Message;

enum { SENSOR_OK = 1 << 0, REPORT_OK = 1 << 1, ALL_OK = SENSOR_OK | REPORT_OK };

extern IWDG_HandleTypeDef hiwdg;
extern void send_text(const char *text);
extern uint32_t read_adc(void);

static QueueHandle_t messages;
static EventGroupHandle_t alive;
static volatile uint32_t dropped;

static uint32_t to_ms(TickType_t ticks) { return (uint32_t)ticks * portTICK_PERIOD_MS; }

static void sensor_task(void *arg)
{
    TickType_t wake = xTaskGetTickCount();
    (void)arg;
    for (;;) {
        vTaskDelayUntil(&wake, pdMS_TO_TICKS(1000));    /* counts from the last wake-up, so it does not drift */
        Message m = { MSG_VALUE, to_ms(wake), (int32_t)(read_adc() * 3300u / 4095u) };
        if (xQueueSend(messages, &m, 0) != pdTRUE) dropped = dropped + 1;   /* never wait here */
        xEventGroupSetBits(alive, SENSOR_OK);
    }
}

static void report_task(void *arg)
{
    Message m;
    char text[48];
    (void)arg;
    for (;;) {
        if (xQueueReceive(messages, &m, pdMS_TO_TICKS(500)) == pdTRUE) {
            if (m.kind == MSG_BUTTON) {
                snprintf(text, sizeof text, "%lu,button\r\n", (unsigned long)m.time_ms);
            } else {
                snprintf(text, sizeof text, "%lu,%ld.%ld,%lu\r\n", (unsigned long)m.time_ms,
                         (long)(m.tenths / 10), (long)(m.tenths % 10), (unsigned long)dropped);
            }
            send_text(text);
        }
        xEventGroupSetBits(alive, REPORT_OK);
    }
}

static void watch_task(void *arg)
{
    (void)arg;
    for (;;) {
        /* Wait until every task has checked in, then clear the bits for the next round. */
        EventBits_t bits = xEventGroupWaitBits(alive, ALL_OK, pdTRUE, pdTRUE, pdMS_TO_TICKS(3000));
        if ((bits & ALL_OK) == ALL_OK) HAL_IWDG_Refresh(&hiwdg);
    }
}

void HAL_GPIO_EXTI_Callback(uint16_t pin)
{
    BaseType_t woken = pdFALSE;
    if (pin == B1_Pin) {
        Message m = { MSG_BUTTON, to_ms(xTaskGetTickCountFromISR()), 0 };
        if (xQueueSendFromISR(messages, &m, &woken) != pdTRUE) dropped = dropped + 1;
        portYIELD_FROM_ISR(woken);      /* run the report task now, not at the next tick */
    }
}

/* Call once, before the scheduler starts and before the button interrupt is switched on. */
void app_start(void)
{
    if (__HAL_RCC_GET_FLAG(RCC_FLAG_IWDGRST)) send_text("restarted by watchdog\r\n");
    __HAL_RCC_CLEAR_RESET_FLAGS();

    messages = xQueueCreate(8, sizeof(Message));
    alive = xEventGroupCreate();
    configASSERT(messages && alive);
    configASSERT(xTaskCreate(sensor_task, "sensor", 256, NULL, 3, NULL) == pdPASS);
    configASSERT(xTaskCreate(report_task, "report", 384, NULL, 2, NULL) == pdPASS);
    configASSERT(xTaskCreate(watch_task, "watch", 128, NULL, 1, NULL) == pdPASS);
}`,
      },
    ],
    checked: 'We ran app.c on the real FreeRTOS kernel on a computer, with simulated time: a normal run, a stuck sensor and a slow report task. It compiles without warnings with ST’s compiler. We have not run it on a board, so expect to do real debugging. That is also what you will talk about in the interview.',
    mistakes: [
      'Feeding the watchdog from a timer interrupt. The interrupt still runs when every task is stuck, so the watchdog never helps.',
      'Printing from several tasks. The texts mix. Let one task own the UART.',
      'Calling a normal FreeRTOS function in an interrupt. Use the one that ends in FromISR, at an allowed interrupt priority.',
    ],
    extra: 'Let the chip sleep in the idle task, and measure the current before and after.',
    resume: 'Designed a FreeRTOS sensor node on STM32: three tasks, a queue, interrupt messages and a watchdog that checks every task. Tested recovery with injected faults in a 6-point test sheet.',
    qa: [
      ['Why vTaskDelayUntil and not vTaskDelay?', 'vTaskDelay waits after the work is done, so the time of the work adds up and the period drifts. vTaskDelayUntil counts from the last wake-up.'],
      ['Queue or global variable?', 'A queue copies the data safely, keeps the order, and lets the receiving task sleep until something comes. A global variable shared by tasks needs protection and tells nobody that it changed.'],
      ['What is priority inversion?', 'A low-priority task holds something a high-priority task needs, and a medium task keeps the low one from finishing. A FreeRTOS mutex helps with priority inheritance. Here one task owns the UART, so no mutex is needed.'],
    ],
    topics: ['freertos', 'interrupts', 'uart', 'adc-pwm', 'debugging'],
  },
}
