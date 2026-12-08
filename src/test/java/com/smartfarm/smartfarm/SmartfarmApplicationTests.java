package com.smartfarm.smartfarm;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class SmartfarmApplicationTests {

	// Disabled because contextLoads requires the live database
	@Disabled("Requires live database connection")
	@Test
	void contextLoads() {
	}

}
