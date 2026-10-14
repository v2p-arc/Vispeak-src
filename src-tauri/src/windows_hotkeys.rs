#![cfg(windows)]

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::Manager;
use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
use windows::Win32::System::Threading::GetCurrentThreadId;
use windows::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, RegisterHotKey, UnregisterHotKey, HOT_KEY_MODIFIERS, MOD_ALT, MOD_CONTROL,
    MOD_NOREPEAT, MOD_SHIFT, MOD_WIN, VK_BACK, VK_CONTROL, VK_ESCAPE, VK_F1, VK_F10, VK_F11,
    VK_F12, VK_F2, VK_F3, VK_F4, VK_F5, VK_F6, VK_F7, VK_F8, VK_F9, VK_LCONTROL, VK_LMENU,
    VK_LSHIFT, VK_LWIN, VK_MENU, VK_RCONTROL, VK_RETURN, VK_RMENU, VK_RSHIFT, VK_RWIN, VK_SHIFT,
    VK_SPACE, VK_TAB,
};
use windows::Win32::UI::WindowsAndMessaging::{
    GetMessageW, PeekMessageW, PostThreadMessageW, SetTimer, MSG, PM_NOREMOVE, WM_HOTKEY,
    WM_TIMER, WM_USER,
};

use crate::hotkeys::HotkeyAction;

const HOTKEY_RECORD_ID: i32 = 1001;
const HOTKEY_CANCEL_ID: i32 = 1002;
const WM_RELOAD_HOTKEYS: u32 = WM_USER + 101;
const TIMER_CANCEL_CHECK_ID: usize = 1;

static WINDOWS_HOTKEY_THREAD_ID: AtomicU32 = AtomicU32::new(0);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinHotkey {
    pub modifiers: HOT_KEY_MODIFIERS,
    pub vk: u32,
}

pub fn parse_hotkey(hotkey_str: &str) -> Option<WinHotkey> {
    let parts: Vec<&str> = hotkey_str.split('+').map(|s| s.trim()).collect();
    if parts.is_empty() {
        return None;
    }

    let mut mods = MOD_NOREPEAT;
    let mut vk_code: Option<u32> = None;

    if parts.len() == 1 {
        match parts[0] {
            "ControlLeft" => return Some(WinHotkey { modifiers: mods, vk: VK_LCONTROL.0 as u32 }),
            "ControlRight" => return Some(WinHotkey { modifiers: mods, vk: VK_RCONTROL.0 as u32 }),
            "Control" | "Ctrl" => return Some(WinHotkey { modifiers: mods, vk: VK_CONTROL.0 as u32 }),
            "ShiftLeft" => return Some(WinHotkey { modifiers: mods, vk: VK_LSHIFT.0 as u32 }),
            "ShiftRight" => return Some(WinHotkey { modifiers: mods, vk: VK_RSHIFT.0 as u32 }),
            "Shift" => return Some(WinHotkey { modifiers: mods, vk: VK_SHIFT.0 as u32 }),
            "AltLeft" => return Some(WinHotkey { modifiers: mods, vk: VK_LMENU.0 as u32 }),
            "AltRight" => return Some(WinHotkey { modifiers: mods, vk: VK_RMENU.0 as u32 }),
            "Alt" => return Some(WinHotkey { modifiers: mods, vk: VK_MENU.0 as u32 }),
            "MetaLeft" | "WinLeft" => return Some(WinHotkey { modifiers: mods, vk: VK_LWIN.0 as u32 }),
            "MetaRight" | "WinRight" => return Some(WinHotkey { modifiers: mods, vk: VK_RWIN.0 as u32 }),
            "Space" => return Some(WinHotkey { modifiers: mods, vk: VK_SPACE.0 as u32 }),
            "Escape" => return Some(WinHotkey { modifiers: mods, vk: VK_ESCAPE.0 as u32 }),
            "Enter" | "Return" => return Some(WinHotkey { modifiers: mods, vk: VK_RETURN.0 as u32 }),
            "Backspace" => return Some(WinHotkey { modifiers: mods, vk: VK_BACK.0 as u32 }),
            "Tab" => return Some(WinHotkey { modifiers: mods, vk: VK_TAB.0 as u32 }),
            "F1" => return Some(WinHotkey { modifiers: mods, vk: VK_F1.0 as u32 }),
            "F2" => return Some(WinHotkey { modifiers: mods, vk: VK_F2.0 as u32 }),
            "F3" => return Some(WinHotkey { modifiers: mods, vk: VK_F3.0 as u32 }),
            "F4" => return Some(WinHotkey { modifiers: mods, vk: VK_F4.0 as u32 }),
            "F5" => return Some(WinHotkey { modifiers: mods, vk: VK_F5.0 as u32 }),
            "F6" => return Some(WinHotkey { modifiers: mods, vk: VK_F6.0 as u32 }),
            "F7" => return Some(WinHotkey { modifiers: mods, vk: VK_F7.0 as u32 }),
            "F8" => return Some(WinHotkey { modifiers: mods, vk: VK_F8.0 as u32 }),
            "F9" => return Some(WinHotkey { modifiers: mods, vk: VK_F9.0 as u32 }),
            "F10" => return Some(WinHotkey { modifiers: mods, vk: VK_F10.0 as u32 }),
            "F11" => return Some(WinHotkey { modifiers: mods, vk: VK_F11.0 as u32 }),
            "F12" => return Some(WinHotkey { modifiers: mods, vk: VK_F12.0 as u32 }),
            s if s.len() == 1 => {
                let ch = s.chars().next().unwrap();
                if ch.is_ascii_alphanumeric() {
                    return Some(WinHotkey { modifiers: mods, vk: ch.to_ascii_uppercase() as u32 });
                }
            }
            _ => {}
        }
    }

    for part in parts {
        match part {
            "Control" | "Ctrl" | "ControlLeft" | "ControlRight" => mods |= MOD_CONTROL,
            "Alt" | "AltLeft" | "AltRight" => mods |= MOD_ALT,
            "Shift" | "ShiftLeft" | "ShiftRight" => mods |= MOD_SHIFT,
            "Meta" | "Win" | "Super" | "MetaLeft" | "MetaRight" => mods |= MOD_WIN,
            "Space" => vk_code = Some(VK_SPACE.0 as u32),
            "Escape" => vk_code = Some(VK_ESCAPE.0 as u32),
            "Enter" | "Return" => vk_code = Some(VK_RETURN.0 as u32),
            "Backspace" => vk_code = Some(VK_BACK.0 as u32),
            "Tab" => vk_code = Some(VK_TAB.0 as u32),
            "F1" => vk_code = Some(VK_F1.0 as u32),
            "F2" => vk_code = Some(VK_F2.0 as u32),
            "F3" => vk_code = Some(VK_F3.0 as u32),
            "F4" => vk_code = Some(VK_F4.0 as u32),
            "F5" => vk_code = Some(VK_F5.0 as u32),
            "F6" => vk_code = Some(VK_F6.0 as u32),
            "F7" => vk_code = Some(VK_F7.0 as u32),
            "F8" => vk_code = Some(VK_F8.0 as u32),
            "F9" => vk_code = Some(VK_F9.0 as u32),
            "F10" => vk_code = Some(VK_F10.0 as u32),
            "F11" => vk_code = Some(VK_F11.0 as u32),
            "F12" => vk_code = Some(VK_F12.0 as u32),
            s if s.len() == 1 => {
                let ch = s.chars().next().unwrap();
                if ch.is_ascii_alphanumeric() {
                    vk_code = Some(ch.to_ascii_uppercase() as u32);
                }
            }
            _ => {}
        }
    }

    vk_code.map(|vk| WinHotkey { modifiers: mods, vk })
}

pub(crate) fn reload_windows_hotkeys() {
    let thread_id = WINDOWS_HOTKEY_THREAD_ID.load(Ordering::SeqCst);
    if thread_id != 0 {
        unsafe {
            let _ = PostThreadMessageW(thread_id, WM_RELOAD_HOTKEYS, WPARAM(0), LPARAM(0));
        }
    }
}

pub(crate) fn start_windows_hotkey_listener(
    app: tauri::AppHandle,
    tx: std::sync::mpsc::Sender<HotkeyAction>,
) {
    std::thread::spawn(move || {
        let tid = unsafe { GetCurrentThreadId() };
        WINDOWS_HOTKEY_THREAD_ID.store(tid, Ordering::SeqCst);

        // Force create Windows message queue for this thread
        let mut dummy = MSG::default();
        unsafe {
            let _ = PeekMessageW(&mut dummy, HWND(std::ptr::null_mut()), 0, 0, PM_NOREMOVE);
        }

        let settings = crate::settings::load_settings();
        let mut current_record_hk = parse_hotkey(&settings.hotkey);
        let mut current_cancel_hk = parse_hotkey(&settings.cancel_hotkey);
        let mut ptt = settings.push_to_talk;

        if let Some(hk) = current_record_hk {
            let res = unsafe {
                RegisterHotKey(
                    HWND(std::ptr::null_mut()),
                    HOTKEY_RECORD_ID,
                    hk.modifiers,
                    hk.vk,
                )
            };
            if let Err(err) = res {
                crate::log_debug(&format!(
                    "[hotkeys] RegisterHotKey record failed for {:?}: {:?}",
                    settings.hotkey, err
                ));
            } else {
                crate::log_debug(&format!(
                    "[hotkeys] RegisterHotKey record active: {:?}",
                    settings.hotkey
                ));
            }
        }

        // Set 100ms timer to dynamically register/unregister cancel hotkey (Esc) when busy
        unsafe {
            let _ = SetTimer(
                HWND(std::ptr::null_mut()),
                TIMER_CANCEL_CHECK_ID,
                100,
                None,
            );
        }

        let mut cancel_registered = false;
        let ptt_watching = Arc::new(AtomicBool::new(false));
        let mut msg = MSG::default();

        while unsafe { GetMessageW(&mut msg, HWND(std::ptr::null_mut()), 0, 0).as_bool() } {
            match msg.message {
                WM_HOTKEY => {
                    let id = msg.wParam.0 as i32;
                    if id == HOTKEY_RECORD_ID {
                        let state_arc = app.state::<Arc<Mutex<crate::audio::AudioState>>>();
                        let (is_rec, is_proc) = {
                            let s = state_arc.inner().lock().unwrap();
                            (s.is_recording, s.is_processing)
                        };

                        if !is_rec && !is_proc {
                            let _ = tx.send(HotkeyAction::StartRecording);

                            if ptt {
                                if let Some(hk) = current_record_hk {
                                    let tx_clone = tx.clone();
                                    let watching = ptt_watching.clone();
                                    watching.store(true, Ordering::SeqCst);
                                    let start_time = Instant::now();

                                    std::thread::spawn(move || {
                                        std::thread::sleep(Duration::from_millis(50));
                                        while watching.load(Ordering::SeqCst) {
                                            let key_still_down = unsafe {
                                                let vk_down =
                                                    (GetAsyncKeyState(hk.vk as i32) as i16) < 0;
                                                let mod_down = if (hk.modifiers.0
                                                    & MOD_CONTROL.0)
                                                    != 0
                                                {
                                                    (GetAsyncKeyState(VK_CONTROL.0 as i32) as i16)
                                                        < 0
                                                } else if (hk.modifiers.0 & MOD_ALT.0) != 0 {
                                                    (GetAsyncKeyState(VK_MENU.0 as i32) as i16) < 0
                                                } else if (hk.modifiers.0 & MOD_SHIFT.0) != 0 {
                                                    (GetAsyncKeyState(VK_SHIFT.0 as i32) as i16)
                                                        < 0
                                                } else if (hk.modifiers.0 & MOD_WIN.0) != 0 {
                                                    (GetAsyncKeyState(VK_LWIN.0 as i32) as i16)
                                                        < 0
                                                        || (GetAsyncKeyState(VK_RWIN.0 as i32)
                                                            as i16)
                                                            < 0
                                                } else {
                                                    true
                                                };
                                                vk_down && mod_down
                                            };

                                            if !key_still_down {
                                                watching.store(false, Ordering::SeqCst);
                                                let elapsed = start_time.elapsed().as_millis();
                                                if elapsed < 300 {
                                                    let _ = tx_clone.send(
                                                        HotkeyAction::CancelRecordingSilently,
                                                    );
                                                } else {
                                                    let _ = tx_clone
                                                        .send(HotkeyAction::StopRecording);
                                                }
                                                break;
                                            }
                                            std::thread::sleep(Duration::from_millis(20));
                                        }
                                    });
                                }
                            }
                        } else if is_rec && !ptt {
                            let _ = tx.send(HotkeyAction::StopRecording);
                        }
                    } else if id == HOTKEY_CANCEL_ID {
                        ptt_watching.store(false, Ordering::SeqCst);
                        let _ = tx.send(HotkeyAction::CancelRecording);
                    }
                }
                WM_TIMER => {
                    if msg.wParam.0 == TIMER_CANCEL_CHECK_ID {
                        let state_arc = app.state::<Arc<Mutex<crate::audio::AudioState>>>();
                        let busy = {
                            if let Ok(s) = state_arc.inner().lock() {
                                s.is_recording || s.is_processing
                            } else {
                                false
                            }
                        };

                        if busy && !cancel_registered {
                            if let Some(hk) = current_cancel_hk {
                                let res = unsafe {
                                    RegisterHotKey(
                                        HWND(std::ptr::null_mut()),
                                        HOTKEY_CANCEL_ID,
                                        hk.modifiers,
                                        hk.vk,
                                    )
                                };
                                if res.is_ok() {
                                    cancel_registered = true;
                                }
                            }
                        } else if !busy && cancel_registered {
                            unsafe {
                                let _ =
                                    UnregisterHotKey(HWND(std::ptr::null_mut()), HOTKEY_CANCEL_ID);
                            }
                            cancel_registered = false;
                        }
                    }
                }
                WM_RELOAD_HOTKEYS => {
                    let s = crate::settings::load_settings();
                    ptt = s.push_to_talk;
                    unsafe {
                        let _ =
                            UnregisterHotKey(HWND(std::ptr::null_mut()), HOTKEY_RECORD_ID);
                        if cancel_registered {
                            let _ =
                                UnregisterHotKey(HWND(std::ptr::null_mut()), HOTKEY_CANCEL_ID);
                            cancel_registered = false;
                        }
                    }
                    current_record_hk = parse_hotkey(&s.hotkey);
                    current_cancel_hk = parse_hotkey(&s.cancel_hotkey);
                    if let Some(hk) = current_record_hk {
                        let res = unsafe {
                            RegisterHotKey(
                                HWND(std::ptr::null_mut()),
                                HOTKEY_RECORD_ID,
                                hk.modifiers,
                                hk.vk,
                            )
                        };
                        crate::log_debug(&format!(
                            "[hotkeys] Reloaded RegisterHotKey record ({:?}): {:?}",
                            s.hotkey,
                            res.is_ok()
                        ));
                    }
                }
                _ => {}
            }
        }

        WINDOWS_HOTKEY_THREAD_ID.store(0, Ordering::SeqCst);
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_default_hotkeys() {
        let hk = parse_hotkey("Control+Space").expect("should parse Control+Space");
        assert_eq!(hk.modifiers, MOD_NOREPEAT | MOD_CONTROL);
        assert_eq!(hk.vk, VK_SPACE.0 as u32);

        let esc = parse_hotkey("Escape").expect("should parse Escape");
        assert_eq!(esc.modifiers, MOD_NOREPEAT);
        assert_eq!(esc.vk, VK_ESCAPE.0 as u32);
    }

    #[test]
    fn test_parse_modifier_variants() {
        let hk1 = parse_hotkey("ControlLeft+Space").expect("should parse ControlLeft+Space");
        assert_eq!(hk1.modifiers, MOD_NOREPEAT | MOD_CONTROL);
        assert_eq!(hk1.vk, VK_SPACE.0 as u32);

        let hk2 = parse_hotkey("Ctrl+Alt+A").expect("should parse Ctrl+Alt+A");
        assert_eq!(hk2.modifiers, MOD_NOREPEAT | MOD_CONTROL | MOD_ALT);
        assert_eq!(hk2.vk, 'A' as u32);

        let hk3 = parse_hotkey("Shift+F12").expect("should parse Shift+F12");
        assert_eq!(hk3.modifiers, MOD_NOREPEAT | MOD_SHIFT);
        assert_eq!(hk3.vk, VK_F12.0 as u32);
    }

    #[test]
    fn test_parse_single_modifiers() {
        let cr = parse_hotkey("ControlRight").expect("should parse ControlRight");
        assert_eq!(cr.modifiers, MOD_NOREPEAT);
        assert_eq!(cr.vk, VK_RCONTROL.0 as u32);

        let cl = parse_hotkey("ControlLeft").expect("should parse ControlLeft");
        assert_eq!(cl.modifiers, MOD_NOREPEAT);
        assert_eq!(cl.vk, VK_LCONTROL.0 as u32);
    }

    #[test]
    fn test_parse_invalid() {
        assert!(parse_hotkey("").is_none());
    }
}

