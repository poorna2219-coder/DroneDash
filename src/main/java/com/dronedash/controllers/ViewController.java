package com.dronedash.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Routes browser navigation paths to the unified Drone Dash frontend shell.
 */
@Controller
public class ViewController {

    @GetMapping({
            "/",
            "/play",
            "/levels",
            "/instructions",
            "/settings",
            "/about"
    })
    public String appShell() {
        return "forward:/html/index.html";
    }
}
