package com.bloodbank.app.config;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import com.mongodb.client.model.IndexOptions;
import com.mongodb.client.model.Indexes;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MongoConfig {

    private final MongoClient mongoClient;

    @Value("${spring.data.mongodb.database}")
    private String databaseName;

    public MongoConfig(MongoClient mongoClient) {
        this.mongoClient = mongoClient;
    }

    @PostConstruct
    public void initIndexes() {
        MongoDatabase database = mongoClient.getDatabase(databaseName);

        // Create 2dsphere index on donor_profiles.location
        MongoCollection<?> donorCollection = database.getCollection("donor_profiles");
        donorCollection.createIndex(
            Indexes.geo2dsphere("location"),
            new IndexOptions()
        );

        // Create 2dsphere index on hospitals.location
        MongoCollection<?> hospitalCollection = database.getCollection("hospitals");
        hospitalCollection.createIndex(
            Indexes.geo2dsphere("location"),
            new IndexOptions()
        );

        System.out.println("✅ MongoDB geo indexes created successfully");
    }
}