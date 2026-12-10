package com.tecnocampus.LS2.protube_back.controller;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;

class IndexControllerTest {
    IndexController indexController = new IndexController();

    @Test
    void home() {

        assertEquals("index", indexController.home().getViewName());
    }

    @Test
    void directAnalyticsNavigationServesTheApplicationShell() throws Exception {
        MockMvcBuilders.standaloneSetup(indexController).build()
                .perform(get("/analytics"))
                .andExpect(status().isOk())
                .andExpect(view().name("index"));
    }

    @Test
    void logout() {

        assertEquals("logout", indexController.logout().getViewName());
    }
}
